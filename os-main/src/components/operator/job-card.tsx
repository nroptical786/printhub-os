import { motion } from "motion/react";
import { Check, ChevronRight, IndianRupee, Printer, X } from "lucide-react";

import { formatINR } from "@/lib/print/pricing";
import { useOperator } from "@/lib/operator/store";
import { statusLabel, type OperatorJob } from "@/lib/operator/types";
import { cn } from "@/lib/utils";

const statusTone: Record<OperatorJob["status"], string> = {
  queued: "bg-[#007AFF]/12 text-[#007AFF]",
  accepted: "bg-[#007AFF]/12 text-[#007AFF]",
  preparing: "bg-[#FF9500]/14 text-[#FF9500]",
  printing: "bg-[#34C759]/14 text-[#248A3D]",
  completed: "bg-[#F2F2F7] text-[#6E6E73]",
};

const nextLabel: Record<OperatorJob["status"], string> = {
  queued: "Accept job",
  accepted: "Start preparing",
  preparing: "Send to printer",
  printing: "Mark completed",
  completed: "Completed",
};

export function JobCard({ job, compact = false }: { job: OperatorJob; compact?: boolean }) {
  const { advanceJob, markPaid, cancelJob } = useOperator();
  const done = job.status === "completed";

  return (
    <motion.article
      layout
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className="apple-card p-4 md:p-5"
    >
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <div className="flex items-center gap-2.5">
            <span className="tabular-nums rounded-xl bg-[#007AFF] px-2.5 py-1 text-xs font-bold text-white">
              {job.token}
            </span>
            <p className="truncate text-[15px] font-bold text-[#1D1D1F]">{job.customerName}</p>
          </div>
          <p className="mt-1 truncate text-xs text-[#6E6E73]">
            {job.jobNumber} · {job.fileNames.join(", ")}
          </p>
        </div>
        <span
          className={cn(
            "shrink-0 rounded-full px-2.5 py-1 text-[11px] font-semibold",
            statusTone[job.status],
          )}
        >
          {statusLabel[job.status]}
        </span>
      </div>

      <dl className="mt-3.5 grid grid-cols-2 gap-2 text-xs sm:grid-cols-4">
        {[
          ["Pages", `${job.pages} × ${job.copies}`],
          ["Mode", job.colorMode === "color" ? "Colour" : "B&W"],
          ["Paper", `${job.paperSize} · ${job.sides === "double" ? "Duplex" : "Single"}`],
          ["Amount", formatINR(job.total)],
        ].map(([label, value]) => (
          <div key={label} className="rounded-[12px] bg-[#F2F2F7] px-3 py-2">
            <dt className="text-[10px] font-semibold uppercase tracking-wider text-[#8E8E93]">
              {label}
            </dt>
            <dd className="tabular-nums mt-0.5 truncate font-bold text-[#1D1D1F]">{value}</dd>
          </div>
        ))}
      </dl>

      {job.notes && !compact && (
        <p className="mt-3 rounded-[12px] bg-[#007AFF]/[0.07] px-3 py-2 text-xs font-medium text-[#1D1D1F]">
          Note: {job.notes}
        </p>
      )}

      <div className="mt-4 flex flex-wrap items-center gap-2">
        {!done && (
          <button
            type="button"
            onClick={() => advanceJob(job.id)}
            className="inline-flex min-h-[38px] items-center gap-1.5 rounded-full bg-[#007AFF] px-4 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-[#0066D6] active:scale-[0.98]"
          >
            {job.status === "preparing" ? (
              <Printer className="size-3.5" />
            ) : (
              <ChevronRight className="size-3.5" />
            )}
            {nextLabel[job.status]}
          </button>
        )}
        {job.paid ? (
          <span className="inline-flex min-h-[34px] items-center gap-1 rounded-full bg-[#34C759]/14 px-3 py-1 text-xs font-semibold text-[#248A3D]">
            <Check className="size-3.5" /> Paid
          </span>
        ) : (
          <button
            type="button"
            onClick={() => markPaid(job.id)}
            className="inline-flex min-h-[38px] items-center gap-1.5 rounded-full bg-[#34C759]/14 px-3.5 py-1.5 text-xs font-semibold text-[#248A3D] transition-colors hover:bg-[#34C759]/22"
          >
            <IndianRupee className="size-3.5" /> Collect cash
          </button>
        )}
        {!done && (
          <button
            type="button"
            onClick={() => cancelJob(job.id)}
            className="ml-auto inline-flex min-h-[38px] items-center gap-1 rounded-full px-3 py-1.5 text-xs font-semibold text-[#FF3B30] transition-colors hover:bg-[#FF3B30]/10"
          >
            <X className="size-3.5" /> Cancel
          </button>
        )}
      </div>
    </motion.article>
  );
}
