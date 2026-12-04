import { createFileRoute } from "@tanstack/react-router";
import { CheckCircle2, FileText, RotateCcw } from "lucide-react";
import { toast } from "sonner";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useOperator } from "@/lib/operator/store";
import { formatINR } from "@/lib/print/pricing";

export const Route = createFileRoute("/staff/history")({
  head: () => ({
    meta: [{ title: "Job History — Staff — SkipPrint" }],
  }),
  component: StaffHistoryPage,
});

function StaffHistoryPage() {
  const { jobs: scopedJobs, setJobStatus } = useOperator();
  const past = scopedJobs.filter((j) =>
    ["completed", "failed", "cancelled"].includes(j.status),
  );

  return (
    <div className="mx-auto w-full max-w-5xl px-4 pt-6 md:px-8 md:pt-10 space-y-5">
      <header>
        <h1 className="text-[28px] leading-tight font-bold tracking-tight text-[#1D1D1F] md:text-[32px]">
          Job History
        </h1>
        <p className="mt-1 text-sm text-[#6E6E73]">
          Completed, failed, and cancelled print orders for your shop.
        </p>
      </header>

      {past.length === 0 ? (
        <div className="apple-card py-12 text-center">
          <CheckCircle2 className="mx-auto size-9 text-[#8E8E93]/60" strokeWidth={1.75} />
          <p className="mt-2 text-sm font-semibold text-[#1D1D1F]">No historical jobs yet</p>
        </div>
      ) : (
        <div className="space-y-2.5">
          {past.map((job) => (
            <div key={job.id} className="apple-card flex flex-wrap items-center justify-between gap-3 p-4">
              <div>
                <div className="flex items-center gap-2">
                  <span className="font-mono text-xs font-bold text-[#007AFF]">{job.token}</span>
                  <span className="text-sm font-semibold text-[#1D1D1F]">{job.customerName}</span>
                  <Badge variant="secondary" className="rounded-full capitalize text-[10px] font-semibold">
                    {job.status}
                  </Badge>
                </div>
                <p className="mt-1 flex items-center gap-1.5 text-xs text-[#6E6E73]">
                  <FileText className="size-3.5" strokeWidth={1.75} /> {job.fileNames.join(", ")} · {formatINR(job.total)}
                </p>
              </div>
              {job.status === "failed" && (
                <Button
                  size="sm"
                  variant="outline"
                  className="rounded-xl text-xs gap-1"
                  onClick={() => {
                    setJobStatus(job.id, "queued");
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
