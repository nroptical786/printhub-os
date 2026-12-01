import { createContext, useContext, useMemo, type ReactNode } from "react";

import { useDemo } from "@/demo/store";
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
}

const OperatorContext = createContext<OperatorContextValue | null>(null);

export function OperatorProvider({ children }: { children: ReactNode }) {
  const {
    hydrated,
    currentShop,
    scopedJobs,
    scopedPrinters,
    advanceJob,
    updateJobStatus,
    markJobPaid,
    cancelJob,
    setPrinterState,
    addPrinter: demoAddPrinter,
    removePrinter,
    updateShopSettings,
  } = useDemo();

  const jobs = useMemo<OperatorJob[]>(
    () =>
      scopedJobs.map((j) => ({
        id: j.id,
        jobNumber: j.jobNumber,
        token: j.token,
        customerName: j.customerName,
        customerPhone: j.customerPhone,
        fileNames: j.fileNames,
        pages: j.pages,
        copies: j.copies,
        colorMode: j.colorMode,
        paperSize: j.paperSize,
        sides: j.sides,
        total: j.total,
        paid: j.paid,
        status: (j.status === "failed" || j.status === "cancelled" ? "queued" : j.status) as JobStatus,
        createdAt: j.createdAt,
        ...(j.notes ? { notes: j.notes } : {}),
      })),
    [scopedJobs],
  );

  const printers = useMemo<Printer[]>(
    () =>
      scopedPrinters.map((p) => ({
        id: p.id,
        name: p.name,
        model: p.model,
        state: p.state,
        paperLevel: p.paperLevel,
        tonerLevel: p.tonerLevel,
        supportsColor: p.supportsColor,
        queued: p.queued,
      })),
    [scopedPrinters],
  );

  const shopId = currentShop?.id ?? "shop-001";

  const value = useMemo<OperatorContextValue>(
    () => ({
      jobs,
      printers,
      shopId,
      loading: !hydrated,
      shopOpen: currentShop?.open ?? true,
      acceptingJobs: currentShop?.acceptingJobs ?? true,
      advanceJob,
      setJobStatus: (id, status) => updateJobStatus(id, status),
      markPaid: markJobPaid,
      cancelJob,
      setPrinterState,
      addPrinter: async (input) => {
        demoAddPrinter({ shopId, ...input });
      },
      removePrinter,
      setShopOpen: (open) => updateShopSettings(shopId, { open }),
      setAcceptingJobs: (acceptingJobs) => updateShopSettings(shopId, { acceptingJobs }),
    }),
    [
      jobs,
      printers,
      shopId,
      hydrated,
      currentShop?.open,
      currentShop?.acceptingJobs,
      advanceJob,
      updateJobStatus,
      markJobPaid,
      cancelJob,
      setPrinterState,
      demoAddPrinter,
      removePrinter,
      updateShopSettings,
    ],
  );

  return <OperatorContext.Provider value={value}>{children}</OperatorContext.Provider>;
}

export function useOperator() {
  const ctx = useContext(OperatorContext);
  if (!ctx) throw new Error("useOperator must be used inside <OperatorProvider>");
  return ctx;
}
