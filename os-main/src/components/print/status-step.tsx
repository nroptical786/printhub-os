import { useEffect } from "react";
import { motion } from "motion/react";
import { Check, Clock, Home, Printer, XCircle } from "lucide-react";
import { Link } from "@tanstack/react-router";

import { StepShell } from "@/components/print/step-shell";
import { Button } from "@/components/ui/button";
import { getApiBaseUrl } from "@/lib/api";
import { usePrintSession } from "@/lib/print/store";
import { cn } from "@/lib/utils";
import type { JobStatus } from "@/lib/print/types";

const timeline: { key: JobStatus; label: string; hint: string }[] = [
  { key: "received", label: "Received", hint: "Waiting for the shop operator" },
  { key: "accepted", label: "Accepted", hint: "Operator accepted your order" },
  { key: "printing", label: "Printing", hint: "Your pages are printing now" },
  { key: "printed", label: "Printed", hint: "Pages printed, finalizing order" },
  { key: "completed", label: "Completed", hint: "Ready for pickup at counter" },
];

export function StatusStep() {
  const { status, setStatus, shop, receipt, resetSession } = usePrintSession();
  const currentIndex = Math.max(0, timeline.findIndex((t) => t.key === status));

  useEffect(() => {
    if (!receipt?.token || !receipt.trackingSecret) return;
    if (status === "completed" || status === "rejected") return;

    const poll = async () => {
      try {
        const base = getApiBaseUrl();
        const res = await fetch(
          `${base}/api/public/jobs/track/${encodeURIComponent(receipt.token)}?secret=${encodeURIComponent(receipt.trackingSecret!)}`,
        );
        if (!res.ok) return;
        const data = (await res.json()) as { ok?: boolean; job?: { status: JobStatus } };
        if (data.ok && data.job?.status) {
          setStatus(data.job.status);
        }
      } catch {
        // ignore transient network errors during poll
      }
    };

    void poll();
    const timer = window.setInterval(() => void poll(), 4000);
    return () => window.clearInterval(timer);
  }, [receipt?.token, receipt?.trackingSecret, status, setStatus]);

  const remaining = Math.max(0, (shop?.estimatedMinutes ?? 5) - currentIndex);
  const done = status === "completed";
  const rejected = status === "rejected";

  return (
    <StepShell
      step="status"
      title="Live status"
      subtitle={receipt ? `Job ${receipt.jobNumber} · Token ${receipt.token}` : undefined}
      footer={
        done ? (
          <div className="flex gap-2">
            <Button asChild variant="glass" size="xl" className="flex-1">
              <Link to="/">
                <Home />
                Home
              </Link>
            </Button>
            <Button
              variant="hero"
              size="xl"
              className="flex-1"
              onClick={() => {
                resetSession();
              }}
            >
              <Printer />
              New print
            </Button>
          </div>
        ) : undefined
      }
    >
      <div className="mx-auto max-w-lg space-y-5">
        {/* Apple Wallet Boarding Pass Token Card */}
        <div className="overflow-hidden rounded-[24px] bg-[#1D1D1F] text-white shadow-[0_12px_36px_rgba(0,0,0,0.18)]">
          <div className="flex items-center justify-between border-b border-white/10 px-6 py-4">
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-[0.08em] text-[#8E8E93]">
                Pickup Pass
              </p>
              <p className="text-sm font-semibold text-white">
                {shop?.name ?? "SkipPrint Counter"}
              </p>
            </div>
            <span
              className={cn(
                "rounded-full px-3 py-1 text-xs font-semibold",
                done
                  ? "bg-[#34C759]/20 text-[#34C759]"
                  : "bg-[#007AFF]/25 text-[#5AC8FA]",
              )}
            >
              {done ? "Ready" : timeline[Math.max(0, currentIndex)]?.label}
            </span>
          </div>

          <div className="flex flex-col items-center px-6 py-7 text-center">
            <motion.span
              className={cn(
                "flex size-20 items-center justify-center rounded-[22px]",
                done ? "bg-[#34C759] text-white" : "bg-[#007AFF] text-white",
              )}
              animate={done ? { scale: [0.92, 1.04, 1] } : { scale: [1, 1.04, 1] }}
              transition={done ? { duration: 0.45 } : { duration: 1.8, repeat: Infinity }}
            >
              {done ? <Check className="size-10" strokeWidth={2.5} /> : <Printer className="size-9" strokeWidth={1.75} />}
            </motion.span>
            {receipt?.token ? (
              <p className="mt-4 font-mono text-3xl font-bold tracking-[0.12em] text-white">
                {receipt.token}
              </p>
            ) : null}
            <h2 className="mt-2 text-xl font-bold tracking-tight">
              {done ? "Ready for collection" : timeline[Math.max(0, currentIndex)]?.label}
            </h2>
            <p className="mt-1 text-xs text-white/70">
              {done
                ? `Show this token at ${shop?.name ?? "the counter"} to collect your prints.`
                : `Estimated ${remaining} minute${remaining === 1 ? "" : "s"} remaining`}
            </p>
          </div>
        </div>

        <ol className="divide-y divide-[#E5E5EA]/70 overflow-hidden rounded-[20px] border border-[#E5E5EA] bg-white shadow-[0_2px_10px_rgba(0,0,0,0.03)]">
          {timeline.map((item, index) => {
            const state =
              index < currentIndex ? "done" : index === currentIndex ? "active" : "todo";
            return (
              <li
                key={item.key}
                className={cn(
                  "flex items-center gap-4 px-4 py-3.5 transition-opacity",
                  state === "todo" && "opacity-45",
                )}
              >
                <span
                  className={cn(
                    "flex size-9 shrink-0 items-center justify-center rounded-xl",
                    state === "done" && "bg-[#34C759]/15 text-[#248A3D]",
                    state === "active" && "bg-[#007AFF] text-white",
                    state === "todo" && "bg-[#F5F5F7] text-[#8E8E93]",
                  )}
                >
                  {state === "done" ? <Check className="size-4.5" strokeWidth={2.2} /> : <Clock className="size-4.5" strokeWidth={1.75} />}
                </span>
                <span className="min-w-0">
                  <span className="block text-sm font-semibold text-[#1D1D1F]">{item.label}</span>
                  <span className="block text-xs text-[#6E6E73]">{item.hint}</span>
                </span>
              </li>
            );
          })}
        </ol>
      </div>
    </StepShell>
  );
}
