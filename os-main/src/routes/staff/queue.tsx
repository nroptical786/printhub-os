import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { CheckCircle2, ChevronRight, FileText, Printer, RotateCcw, XCircle } from "lucide-react";
import { toast } from "sonner";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useDemo } from "@/demo/store";
import type { DemoJobStatus } from "@/demo/types";
import { useAuth } from "@/lib/auth";
import { formatINR } from "@/lib/print/pricing";

export const Route = createFileRoute("/staff/queue")({
  head: () => ({
    meta: [{ title: "Print Queue — Staff — Shop OS" }],
  }),
  component: StaffQueuePage,
});

const FILTERS: { key: "all" | DemoJobStatus; label: string }[] = [
  { key: "all", label: "All" },
  { key: "queued", label: "Queued" },
  { key: "accepted", label: "Accepted" },
  { key: "preparing", label: "Preparing" },
  { key: "printing", label: "Printing" },
  { key: "failed", label: "Failed" },
];

function StaffQueuePage() {
  const { hasPermission } = useAuth();
  const { scopedJobs, advanceJob, markJobPaid, retryFailedJob, cancelJob } = useDemo();
  const [filter, setFilter] = useState<"all" | DemoJobStatus>("all");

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
        <h1 className="text-2xl font-extrabold tracking-tight md:text-3xl">Print Queue</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Transition jobs from Queued → Accepted → Preparing → Printing → Completed.
        </p>
      </header>

      <div className="flex flex-wrap gap-2">
        {FILTERS.map((f) => (
          <Button
            key={f.key}
            size="sm"
            variant={filter === f.key ? "hero" : "outline"}
            className="rounded-2xl"
            onClick={() => setFilter(f.key)}
          >
            {f.label}
          </Button>
        ))}
      </div>

      <div className="space-y-3">
        {jobs.length === 0 ? (
          <div className="surface-card py-12 text-center">
            <CheckCircle2 className="mx-auto size-9 text-success/60" />
            <p className="mt-2 text-sm font-bold">No jobs in this filter</p>
          </div>
        ) : (
          jobs.map((job) => (
            <div key={job.id} className="surface-card flex flex-wrap items-center justify-between gap-4 p-5">
              <div className="flex items-start gap-3">
                <div className="flex size-12 shrink-0 flex-col items-center justify-center rounded-2xl bg-primary-soft text-primary">
                  <span className="text-[9px] font-bold uppercase">Token</span>
                  <span className="text-xs font-extrabold">{job.token}</span>
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <p className="text-sm font-extrabold">{job.customerName}</p>
                    <Badge variant="secondary" className="capitalize text-[10px] font-bold">
                      {job.status}
                    </Badge>
                  </div>
                  <p className="mt-1 flex items-center gap-1.5 text-xs text-muted-foreground">
                    <FileText className="size-3.5" />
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
                      markJobPaid(job.id);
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
                      retryFailedJob(job.id);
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
