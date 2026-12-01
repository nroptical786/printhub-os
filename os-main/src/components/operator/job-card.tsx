import { motion } from "motion/react";
import { Check, ChevronRight, IndianRupee, Printer, X } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { formatINR } from "@/lib/print/pricing";
import { useOperator } from "@/lib/operator/store";
import { statusLabel, type OperatorJob } from "@/lib/operator/types";
import { cn } from "@/lib/utils";

const statusTone: Record<OperatorJob["status"], string> = {
  queued: "bg-primary-soft text-primary",
  accepted: "bg-primary-soft text-primary",
  preparing: "bg-amber-500/15 text-amber-600",
  printing: "bg-emerald-500/15 text-emerald-600",
  completed: "bg-muted text-muted-foreground",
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
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      className="glass rounded-4xl p-4 shadow-soft md:p-5"
    >
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <div className="flex items-center gap-2">
            <span className="gradient-primary rounded-2xl px-2.5 py-1 text-xs font-bold text-primary-foreground">
              {job.token}
            </span>
            <p className="truncate text-sm font-bold">{job.customerName}</p>
          </div>
          <p className="mt-1 truncate text-xs text-muted-foreground">
            {job.jobNumber} · {job.fileNames.join(", ")}
          </p>
        </div>
        <Badge className={cn("shrink-0 border-transparent", statusTone[job.status])}>
          {statusLabel[job.status]}
        </Badge>
      </div>

      <dl className="mt-4 grid grid-cols-2 gap-2 text-xs sm:grid-cols-4">
        {[
          ["Pages", `${job.pages} × ${job.copies}`],
          ["Mode", job.colorMode === "color" ? "Colour" : "B&W"],
          ["Paper", `${job.paperSize} · ${job.sides === "double" ? "Duplex" : "Single"}`],
          ["Amount", formatINR(job.total)],
        ].map(([label, value]) => (
          <div key={label} className="rounded-2xl bg-card/70 px-3 py-2">
            <dt className="text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">
              {label}
            </dt>
            <dd className="mt-0.5 font-bold">{value}</dd>
          </div>
        ))}
      </dl>

      {job.notes && !compact && (
        <p className="mt-3 rounded-2xl bg-primary-soft/50 px-3 py-2 text-xs font-medium">
          Note: {job.notes}
        </p>
      )}

      <div className="mt-4 flex flex-wrap items-center gap-2">
        {!done && (
          <Button variant="hero" size="sm" onClick={() => advanceJob(job.id)}>
            {job.status === "preparing" ? <Printer /> : <ChevronRight />}
            {nextLabel[job.status]}
          </Button>
        )}
        {job.paid ? (
          <Badge className="border-transparent bg-emerald-500/15 text-emerald-600">
            <Check className="mr-1 size-3" /> Paid
          </Badge>
        ) : (
          <Button variant="glass" size="sm" onClick={() => markPaid(job.id)}>
            <IndianRupee /> Collect cash
          </Button>
        )}
        {!done && (
          <Button
            variant="ghost"
            size="sm"
            className="ml-auto text-muted-foreground"
            onClick={() => cancelJob(job.id)}
          >
            <X /> Cancel
          </Button>
        )}
      </div>
    </motion.article>
  );
}
