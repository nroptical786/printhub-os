import { createFileRoute } from "@tanstack/react-router";
import { useCallback, useEffect, useState } from "react";
import {
  ArrowLeft,
  CheckCircle2,
  Download,
  IndianRupee,
  Printer,
  RefreshCw,
  Settings,
  XCircle,
} from "lucide-react";
import { toast } from "sonner";

import {
  AppleCard,
  AppleEmptyState,
  AppleSearchBar,
  AppleSegmentedControl,
  AppleStatusPill,
} from "@/components/apple-ui";
import { PrintSettingsPanel } from "@/components/operator/print-settings-panel";
import { OperatorHeader } from "@/components/shell/operator-shell";
import { Button } from "@/components/ui/button";
import { apiFetch, getApiBaseUrl, getStoredTokens } from "@/lib/api";

export const Route = createFileRoute("/operator/jobs")({
  head: () => ({
    meta: [
      { title: "Print Queue — SkipPrint" },
      {
        name: "description",
        content:
          "Realtime print queue, Print Settings, printer configurations, and shop Customer QR & PIN management.",
      },
    ],
  }),
  component: OperatorJobs,
});

type JobStatus = "received" | "accepted" | "printing" | "printed" | "completed" | "rejected";

interface BackendJob {
  id: string;
  job_number: string;
  token: string;
  customer_name: string;
  customer_phone: string;
  pages: number;
  copies: number;
  color_mode: "bw" | "color";
  paper_size: string;
  orientation: string;
  sides: string;
  pages_per_sheet: number;
  total: string;
  payment_method: string;
  paid: boolean;
  status: JobStatus;
  version: number;
  assigned_staff_id: string | null;
  assigned_staff_name: string | null;
  assigned_printer_id: string | null;
  assigned_printer_name: string | null;
  created_at: string;
  files: Array<{ id: string; name: string; pages: number; size: number }>;
}

const NEXT_STATUS: Partial<Record<JobStatus, { next: JobStatus; label: string }>> = {
  received: { next: "accepted", label: "Accept Order" },
  accepted: { next: "printing", label: "Start Printing" },
  printing: { next: "printed", label: "Mark Printed" },
  printed: { next: "completed", label: "Mark Completed" },
};

const STATUS_TONE: Record<JobStatus, "blue" | "amber" | "green" | "red" | "purple" | "gray"> = {
  received: "amber",
  accepted: "blue",
  printing: "purple",
  printed: "green",
  completed: "gray",
  rejected: "red",
};

function OperatorJobs() {
  const [showSettings, setShowSettings] = useState(false);
  const [jobs, setJobs] = useState<BackendJob[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<"all" | JobStatus>("all");
  const [query, setQuery] = useState("");

  const fetchJobs = useCallback(async () => {
    const res = await apiFetch<{ ok: boolean; jobs: BackendJob[] }>("/api/operator/jobs");
    if (res.ok && res.data.jobs) {
      setJobs(res.data.jobs);
    }
    setLoading(false);
  }, []);

  useEffect(() => {
    void fetchJobs();
    const timer = window.setInterval(() => {
      if (!showSettings) void fetchJobs();
    }, 6000);
    return () => window.clearInterval(timer);
  }, [fetchJobs, showSettings]);

  async function transitionStatus(job: BackendJob, nextStatus: JobStatus) {
    const res = await apiFetch<{ ok: boolean; error?: string }>(`/api/operator/jobs/${job.id}/status`, {
      method: "PATCH",
      body: JSON.stringify({ status: nextStatus, expectedVersion: job.version }),
    });
    if (res.ok) {
      toast.success(`Token ${job.token} → ${nextStatus}`);
      await fetchJobs();
    } else {
      toast.error(res.data.error || "Could not update status");
      await fetchJobs();
    }
  }

  async function confirmCash(job: BackendJob) {
    const res = await apiFetch(`/api/operator/jobs/${job.id}/pay-cash`, { method: "POST" });
    if (res.ok) {
      toast.success(`Cash collected for Token ${job.token}`);
      await fetchJobs();
    } else {
      toast.error(res.data.error || "Failed to confirm cash");
    }
  }

  async function downloadJobFile(jobId: string, fileId: string, fileName: string) {
    const { accessToken } = getStoredTokens();
    const url = `${getApiBaseUrl()}/api/operator/jobs/${jobId}/files/${fileId}`;
    const res = await fetch(url, {
      headers: accessToken ? { Authorization: `Bearer ${accessToken}` } : {},
    });
    if (!res.ok) {
      toast.error("Could not download file");
      return;
    }
    const blob = await res.blob();
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = fileName;
    a.click();
    URL.revokeObjectURL(a.href);
  }

  const filtered = jobs.filter((job) => {
    const matchesStatus = filter === "all" || job.status === filter;
    const q = query.trim().toLowerCase();
    const matchesQuery =
      !q ||
      [job.job_number, job.token, job.customer_name, job.customer_phone, ...job.files.map((f) => f.name)]
        .join(" ")
        .toLowerCase()
        .includes(q);
    return matchesStatus && matchesQuery;
  });

  return (
    <div className="mx-auto w-full max-w-5xl px-4 pt-6 md:px-8 md:pt-10 space-y-5">
      <OperatorHeader
        title={showSettings ? "Print Settings" : "Print Queue"}
        subtitle={
          showSettings
            ? "Printers, custom pricing, GST, and Customer QR & PIN"
            : `${jobs.length} live order(s) in queue`
        }
        action={
          <div className="flex items-center gap-2">
            {!showSettings && (
              <Button
                variant="outline"
                size="sm"
                className="min-h-[40px] rounded-full"
                onClick={() => void fetchJobs()}
              >
                <RefreshCw className="size-3.5" /> Refresh
              </Button>
            )}
            <Button
              size="sm"
              variant={showSettings ? "outline" : "default"}
              onClick={() => setShowSettings((s) => !s)}
              className={
                showSettings
                  ? "min-h-[40px] rounded-full gap-1.5"
                  : "min-h-[40px] rounded-full bg-[#007AFF] px-4 text-xs font-semibold text-white hover:bg-[#0066CC] gap-1.5"
              }
            >
              {showSettings ? (
                <>
                  <ArrowLeft className="size-3.5" /> Back to Print Queue
                </>
              ) : (
                <>
                  <Settings className="size-3.5" /> Print Settings
                </>
              )}
            </Button>
          </div>
        }
      />

      {showSettings ? (
        <PrintSettingsPanel />
      ) : (
        <>
          <AppleSearchBar
            value={query}
            onChange={setQuery}
            placeholder="Search by token, order #, customer or file..."
          />

          <div className="overflow-x-auto pb-1">
            <AppleSegmentedControl
              value={filter}
              onChange={setFilter}
              options={[
                { value: "all", label: "All", count: jobs.length },
                { value: "received", label: "Received", count: jobs.filter((j) => j.status === "received").length },
                { value: "accepted", label: "Accepted", count: jobs.filter((j) => j.status === "accepted").length },
                { value: "printing", label: "Printing", count: jobs.filter((j) => j.status === "printing").length },
                { value: "printed", label: "Printed", count: jobs.filter((j) => j.status === "printed").length },
                { value: "completed", label: "Completed", count: jobs.filter((j) => j.status === "completed").length },
              ]}
            />
          </div>

          <div className="space-y-3">
            {loading ? (
              <AppleCard padding="lg" className="text-center text-sm text-[#6E6E73]">
                Loading live print queue...
              </AppleCard>
            ) : filtered.length === 0 ? (
              <AppleEmptyState
                icon={Printer}
                title="No print jobs in this view"
                description="New customer QR or PIN orders will appear here automatically."
              />
            ) : (
              filtered.map((job) => {
                const nextAction = NEXT_STATUS[job.status];
                return (
                  <AppleCard key={job.id} padding="md" className="space-y-3">
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div className="flex items-start gap-3">
                        <div className="flex size-12 shrink-0 flex-col items-center justify-center rounded-2xl bg-[#007AFF]/10 text-[#007AFF]">
                          <span className="text-[9px] font-semibold uppercase">Token</span>
                          <span className="font-mono text-sm font-bold">{job.token}</span>
                        </div>
                        <div>
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="text-sm font-bold">{job.customer_name}</span>
                            <span className="font-mono text-xs text-[#6E6E73]">{job.job_number}</span>
                            <AppleStatusPill tone={STATUS_TONE[job.status]} dot className="capitalize">
                              {job.status}
                            </AppleStatusPill>
                            <AppleStatusPill tone={job.paid ? "green" : "amber"}>
                              {job.paid ? "Paid (Cash)" : "Payment Pending"}
                            </AppleStatusPill>
                          </div>
                          <p className="mt-1 text-xs text-[#6E6E73] dark:text-[#8E8E93]">
                            {job.pages}p × {job.copies} · {job.paper_size} · {job.orientation} ·{" "}
                            {job.color_mode === "color" ? "Color" : "B&W"} · {job.pages_per_sheet}-up ·{" "}
                            {new Date(job.created_at).toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit" })}
                          </p>
                        </div>
                      </div>

                      <div className="text-right">
                        <p className="tabular-nums text-lg font-bold text-[#1D1D1F] dark:text-white">
                          ₹{Number(job.total).toFixed(2)}
                        </p>
                      </div>
                    </div>

                    {job.files.length > 0 && (
                      <div className="flex flex-wrap gap-2">
                        {job.files.map((f) => (
                          <button
                            key={f.id}
                            type="button"
                            onClick={() => void downloadJobFile(job.id, f.id, f.name)}
                            className="inline-flex items-center gap-1.5 rounded-full border border-[#E5E5EA] bg-[#F5F5F7] px-3 py-1 text-xs font-medium hover:bg-[#E5E5EA] dark:border-white/10 dark:bg-[#2C2C2E]"
                          >
                            <Download className="size-3 text-[#007AFF]" />
                            {f.name} ({f.pages}p)
                          </button>
                        ))}
                      </div>
                    )}

                    <div className="flex flex-wrap items-center justify-end gap-2 border-t border-[#E5E5EA] pt-3 dark:border-white/10">
                      {!job.paid && job.status !== "rejected" && (
                        <Button
                          size="sm"
                          variant="outline"
                          className="rounded-full text-xs gap-1"
                          onClick={() => void confirmCash(job)}
                        >
                          <IndianRupee className="size-3.5" /> Confirm Cash
                        </Button>
                      )}
                      {job.status === "received" && (
                        <Button
                          size="sm"
                          variant="ghost"
                          className="rounded-full text-xs text-[#FF3B30] gap-1"
                          onClick={() => void transitionStatus(job, "rejected")}
                        >
                          <XCircle className="size-3.5" /> Reject
                        </Button>
                      )}
                      {nextAction && (
                        <Button
                          size="sm"
                          className="rounded-full bg-[#007AFF] px-4 text-xs font-semibold text-white hover:bg-[#0066CC] gap-1"
                          onClick={() => void transitionStatus(job, nextAction.next)}
                        >
                          <CheckCircle2 className="size-3.5" /> {nextAction.label}
                        </Button>
                      )}
                    </div>
                  </AppleCard>
                );
              })
            )}
          </div>
        </>
      )}
    </div>
  );
}
