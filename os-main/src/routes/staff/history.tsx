import { createFileRoute } from "@tanstack/react-router";
import { CheckCircle2, FileText, RotateCcw } from "lucide-react";
import { toast } from "sonner";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useDemo } from "@/demo/store";
import { formatINR } from "@/lib/print/pricing";

export const Route = createFileRoute("/staff/history")({
  head: () => ({
    meta: [{ title: "Job History — Staff — Shop OS" }],
  }),
  component: StaffHistoryPage,
});

function StaffHistoryPage() {
  const { scopedJobs, retryFailedJob } = useDemo();
  const past = scopedJobs.filter((j) =>
    ["completed", "failed", "cancelled"].includes(j.status),
  );

  return (
    <div className="mx-auto w-full max-w-5xl px-4 pt-6 md:px-8 md:pt-10 space-y-5">
      <header>
        <h1 className="text-2xl font-extrabold tracking-tight md:text-3xl">Job History</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Completed, failed, and cancelled print orders for your shop.
        </p>
      </header>

      {past.length === 0 ? (
        <div className="surface-card py-12 text-center">
          <CheckCircle2 className="mx-auto size-9 text-muted-foreground/50" />
          <p className="mt-2 text-sm font-bold">No historical jobs yet</p>
        </div>
      ) : (
        <div className="space-y-2.5">
          {past.map((job) => (
            <div key={job.id} className="surface-card flex flex-wrap items-center justify-between gap-3 p-4">
              <div>
                <div className="flex items-center gap-2">
                  <span className="text-xs font-extrabold text-primary">{job.token}</span>
                  <span className="text-sm font-bold">{job.customerName}</span>
                  <Badge variant="secondary" className="capitalize text-[10px]">
                    {job.status}
                  </Badge>
                </div>
                <p className="mt-1 flex items-center gap-1.5 text-xs text-muted-foreground">
                  <FileText className="size-3.5" /> {job.fileNames.join(", ")} · {formatINR(job.total)}
                </p>
              </div>
              {job.status === "failed" && (
                <Button
                  size="sm"
                  variant="outline"
                  className="rounded-xl text-xs gap-1"
                  onClick={() => {
                    retryFailedJob(job.id);
                    toast.success("Job moved back to queue");
                  }}
                >
                  <RotateCcw className="size-3.5" /> Retry
                </Button>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
