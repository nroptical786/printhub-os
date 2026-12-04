import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { toast } from "sonner";

import { apiFetch } from "@/lib/api";
import { useAuth } from "@/lib/auth";
import type { JobStatus } from "@/lib/print/types";
import type { OperatorJob, Printer, PrinterState } from "./types";

interface OperatorContextValue {
  jobs: OperatorJob[];
  printers: Printer[];
  shopId: string | null;
  loading: boolean;
  shopOpen: boolean;
  acceptingJobs: boolean;
  advanceJob: (id: string) => void;
  setJobStatus: (id: string, status: JobStatus) => void;
  markPaid: (id: string) => void;
  cancelJob: (id: string) => void;
  setPrinterState: (id: string, state: PrinterState) => void;
  addPrinter: (input: { name: string; model: string; supportsColor: boolean }) => Promise<void>;
  removePrinter: (id: string) => void;
  setShopOpen: (open: boolean) => void;
  setAcceptingJobs: (accepting: boolean) => void;
  refresh: () => Promise<void>;
}

const OperatorContext = createContext<OperatorContextValue | null>(null);

const NEXT_STATUS_MAP: Partial<Record<JobStatus, JobStatus>> = {
  received: "accepted",
  queued: "accepted",
  accepted: "printing",
  preparing: "printing",
  printing: "printed",
  printed: "completed",
};

export function OperatorProvider({ children }: { children: ReactNode }) {
  const { user, demoUser } = useAuth();
  const [jobs, setJobs] = useState<OperatorJob[]>([]);
  const [printers, setPrinters] = useState<Printer[]>([]);
  const [shopId, setShopId] = useState<string | null>(demoUser?.shopId ?? null);
  const [shopOpen, setShopOpenState] = useState(true);
  const [acceptingJobs, setAcceptingJobsState] = useState(true);
  const [loading, setLoading] = useState(true);

  const refresh = useCallback(async () => {
    if (!user) {
      setJobs([]);
      setPrinters([]);
      setLoading(false);
      return;
    }
    const res = await apiFetch<{
      ok: boolean;
      shop?: { id: string; open: boolean; accepting_jobs: boolean } | null;
      jobs?: Array<{
        id: string;
        job_number: string;
        token: string;
        customer_name: string;
        customer_phone: string;
        pages: number;
        copies: number;
        color_mode: "bw" | "color";
        paper_size: "A4" | "A3" | "Letter" | "Legal";
        sides: "single" | "double";
        total: string | number;
        paid: boolean;
        status: JobStatus;
        created_at: string;
        notes?: string;
        files?: Array<{ name: string }>;
      }>;
      printers?: Array<{
        id: string;
        name: string;
        model: string;
        status: PrinterState;
        paper_level?: number;
        toner_level?: number;
        supports_color: boolean;
      }>;
    }>("/api/operator/dashboard");

    if (res.ok && res.data.ok) {
      if (res.data.shop) {
        setShopId(res.data.shop.id);
        setShopOpenState(res.data.shop.open);
        setAcceptingJobsState(res.data.shop.accepting_jobs);
      }
      setJobs(
        (res.data.jobs ?? []).map((j) => ({
          id: j.id,
          jobNumber: j.job_number,
          token: j.token,
          customerName: j.customer_name,
          customerPhone: j.customer_phone,
          fileNames: (j.files ?? []).map((f) => f.name),
          pages: j.pages,
          copies: j.copies,
          colorMode: j.color_mode,
          paperSize: j.paper_size,
          sides: j.sides,
          total: Number(j.total),
          paid: j.paid,
          status: j.status,
          createdAt: j.created_at,
          ...(j.notes ? { notes: j.notes } : {}),
        })),
      );
      setPrinters(
        (res.data.printers ?? []).map((p) => ({
          id: p.id,
          name: p.name,
          model: p.model,
          state: p.status,
          paperLevel: p.paper_level ?? 100,
          tonerLevel: p.toner_level ?? 100,
          supportsColor: p.supports_color,
          queued: 0,
        })),
      );
    }
    setLoading(false);
  }, [user]);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  const setJobStatus = useCallback(
    async (id: string, status: JobStatus) => {
      const res = await apiFetch(`/api/operator/jobs/${id}/status`, {
        method: "PATCH",
        body: JSON.stringify({ status }),
      });
      if (!res.ok) toast.error(res.data.error || "Could not update job status");
      await refresh();
    },
    [refresh],
  );

  const advanceJob = useCallback(
    (id: string) => {
      const job = jobs.find((j) => j.id === id);
      if (!job) return;
      const next = NEXT_STATUS_MAP[job.status];
      if (next) void setJobStatus(id, next);
    },
    [jobs, setJobStatus],
  );

  const markPaid = useCallback(
    async (id: string) => {
      const res = await apiFetch(`/api/operator/jobs/${id}/pay-cash`, { method: "POST" });
      if (!res.ok) toast.error(res.data.error || "Failed to confirm payment");
      await refresh();
    },
    [refresh],
  );

  const cancelJob = useCallback(
    (id: string) => {
      void setJobStatus(id, "rejected");
    },
    [setJobStatus],
  );

  const addPrinter = useCallback(
    async (input: { name: string; model: string; supportsColor: boolean }) => {
      await apiFetch("/api/operator/printers", {
        method: "POST",
        body: JSON.stringify({
          externalKey: `manual-${Date.now()}`,
          name: input.name,
          model: input.model,
          colorConfig: input.supportsColor ? "both" : "bw",
        }),
      });
      await refresh();
    },
    [refresh],
  );

  const removePrinter = useCallback(
    async (id: string) => {
      await apiFetch(`/api/operator/printers/${id}`, { method: "DELETE" });
      await refresh();
    },
    [refresh],
  );

  const setShopOpen = useCallback(
    async (open: boolean) => {
      setShopOpenState(open);
      await apiFetch("/api/operator/settings", {
        method: "PATCH",
        body: JSON.stringify({ open }),
      });
    },
    [],
  );

  const setAcceptingJobs = useCallback(
    async (accepting: boolean) => {
      setAcceptingJobsState(accepting);
      await apiFetch("/api/operator/settings", {
        method: "PATCH",
        body: JSON.stringify({ acceptingJobs: accepting }),
      });
    },
    [],
  );

  const value = useMemo<OperatorContextValue>(
    () => ({
      jobs,
      printers,
      shopId,
      loading,
      shopOpen,
      acceptingJobs,
      advanceJob,
      setJobStatus: (id, status) => void setJobStatus(id, status),
      markPaid: (id) => void markPaid(id),
      cancelJob,
      setPrinterState: () => {},
      addPrinter,
      removePrinter: (id) => void removePrinter(id),
      setShopOpen: (open) => void setShopOpen(open),
      setAcceptingJobs: (acc) => void setAcceptingJobs(acc),
      refresh,
    }),
    [
      jobs,
      printers,
      shopId,
      loading,
      shopOpen,
      acceptingJobs,
      advanceJob,
      setJobStatus,
      markPaid,
      cancelJob,
      addPrinter,
      removePrinter,
      setShopOpen,
      setAcceptingJobs,
      refresh,
    ],
  );

  return <OperatorContext.Provider value={value}>{children}</OperatorContext.Provider>;
}

export function useOperator() {
  const ctx = useContext(OperatorContext);
  if (!ctx) throw new Error("useOperator must be used inside OperatorProvider");
  return ctx;
}
