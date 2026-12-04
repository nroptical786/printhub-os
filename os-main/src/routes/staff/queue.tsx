import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { CheckCircle2, ChevronRight, FileText, Printer, RotateCcw, XCircle } from "lucide-react";
import { toast } from "sonner";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/lib/auth";
import { useOperator } from "@/lib/operator/store";
import { formatINR } from "@/lib/print/pricing";
import type { JobStatus } from "@/lib/print/types";

export const Route = createFileRoute("/staff/queue")({
  head: () => ({
    meta: [{ title: "Print Queue — Staff — SkipPrint" }],
  }),
  component: StaffQueuePage,
});

const FILTERS: { key: "all" | JobStatus; label: string }[] = [
  { key: "all", label: "All" },
  { key: "received", label: "Received" },
  { key: "queued", label: "Queued" },
  { key: "accepted", label: "Accepted" },
  { key: "printing", label: "Printing" },
  { key: "printed", label: "Printed" },
  { key: "failed", label: "Failed" },
];

function StaffQueuePage() {
  const { hasPermission } = useAuth();
  const { jobs: scopedJobs, advanceJob, markPaid, setJobStatus, cancelJob } = useOperator();
  const [filter, setFilter] = useState<"all" | JobStatus>("all");

  if (!hasPermission("print_queue")) {
    return (
      <div className="mx-auto max-w-xl px-4 py-16 text-center">
        <div className="surface-card p-8 shadow-float">
          <h1 className="text-xl font-extrabold">Print Queue Restricted</h1>
          <p className="mt-2 text-sm text-muted-foreground">
            Your Shop Admin has disabled Print Queue access for your account.
          </p>
        </div>
      </div>
    );
  }

  const jobs = scopedJobs.filter((j) =>
    filter === "all" ? j.status !== "completed" && j.status !== "cancelled" : j.status === filter,
  );

  return (
    <div className="mx-auto w-full max-w-5xl px-4 pt-6 md:px-8 md:pt-10 space-y-5">
      <header>
        <h1 className="text-[28px] leading-tight font-bold tracking-tight text-[#1D1D1F] md:text-[32px]">
          Print Queue
        </h1>
        <p className="mt-1 text-sm text-[#6E6E73]">
          Transition jobs from Queued → Accepted → Preparing → Printing → Completed.
        </p>
      </header>

      <div className="flex flex-wrap gap-2">
        {FILTERS.map((f) => {
          const active = filter === f.key;
          return (
            <Button
              key={f.key}
              size="sm"
              variant={active ? "default" : "outline"}
              className={
                active
                  ? "min-h-[38px] rounded-full bg-[#007AFF] px-4 text-xs font-semibold text-white hover:bg-[#0066CC]"
                  : "min-h-[38px] rounded-full border-[#E5E5EA] bg-white px-4 text-xs font-semibold text-[#1D1D1F] hover:bg-[#F5F5F7]"
              }
              onClick={() => setFilter(f.key)}
            >
              {f.label}
            </Button>
          );
        })}
      </div>

      <div className="space-y-3">
        {jobs.length === 0 ? (
          <div className="apple-card py-12 text-center">
            <CheckCircle2 className="mx-auto size-9 text-[#34C759]" strokeWidth={1.75} />
            <p className="mt-2 text-sm font-semibold text-[#1D1D1F]">No jobs in this filter</p>
          </div>
        ) : (
          jobs.map((job) => (
            <div key={job.id} className="apple-card flex flex-wrap items-center justify-between gap-4 p-4 md:p-5">
              <div className="flex items-start gap-3">
                <div className="flex size-12 shrink-0 flex-col items-center justify-center rounded-2xl bg-[#007AFF]/10 text-[#007AFF]">
                  <span className="text-[9px] font-semibold uppercase">Token</span>
                  <span className="text-xs font-bold font-mono">{job.token}</span>
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <p className="text-sm font-semibold text-[#1D1D1F]">{job.customerName}</p>
                    <Badge variant="secondary" className="rounded-full capitalize text-[10px] font-semibold">
                      {job.status}
                    </Badge>
                  </div>
                  <p className="mt-1 flex items-center gap-1.5 text-xs text-[#6E6E73]">
                    <FileText className="size-3.5" strokeWidth={1.75} />
                    {job.fileNames.join(", ")} · {job.pages}p × {job.copies} · {job.paperSize}
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <span className="text-sm font-extrabold">{formatINR(job.total)}</span>
                {!job.paid && (
                  <Button
                    size="sm"
                    variant="outline"
                    className="rounded-xl text-xs"
                    onClick={() => {
                      markPaid(job.id);
                      toast.success("Marked paid");
                    }}
                  >
                    Mark Paid
                  </Button>
                )}
                {job.status === "failed" ? (
                  <Button
                    size="sm"
                    variant="hero"
                    className="rounded-xl text-xs gap-1"
                    onClick={() => {
                      setJobStatus(job.id, "queued");
                      toast.success("Job re-queued");
                    }}
                  >
                    <RotateCcw className="size-3.5" /> Retry
                  </Button>
                ) : (
                  <Button
                    size="sm"
                    variant="hero"
                    className="rounded-xl text-xs gap-1"
                    onClick={() => advanceJob(job.id)}
                  >
                    Next Step <ChevronRight className="size-3.5" />
                  </Button>
                )}
                <Button
                  size="sm"
                  variant="ghost"
                  className="rounded-xl text-xs text-destructive"
                  onClick={() => {
                    cancelJob(job.id);
                    toast.info("Job cancelled");
                  }}
                >
                  <XCircle className="size-4" />
                </Button>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
