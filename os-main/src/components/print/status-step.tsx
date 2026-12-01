import { useEffect } from "react";
import { motion } from "motion/react";
import { Check, Clock, Home, Printer } from "lucide-react";
import { Link } from "@tanstack/react-router";

import { StepShell } from "@/components/print/step-shell";
import { Button } from "@/components/ui/button";
import { usePrintSession } from "@/lib/print/store";
import { cn } from "@/lib/utils";
import type { JobStatus } from "@/lib/print/types";

const timeline: { key: JobStatus; label: string; hint: string }[] = [
  { key: "queued", label: "Queued", hint: "Waiting for the operator" },
  { key: "accepted", label: "Accepted", hint: "Operator accepted your job" },
  { key: "preparing", label: "Preparing", hint: "Setting up the printer" },
  { key: "printing", label: "Printing", hint: "Your pages are printing" },
  { key: "completed", label: "Completed", hint: "Ready for collection" },
];

export function StatusStep() {
  const { status, setStatus, shop, receipt, resetSession } = usePrintSession();
  const currentIndex = timeline.findIndex((t) => t.key === status);

  useEffect(() => {
    if (status === "completed") return;
    const timer = window.setTimeout(() => {
      const next = timeline[currentIndex + 1];
      if (next) setStatus(next.key);
    }, 4000);
    return () => window.clearTimeout(timer);
  }, [status, currentIndex, setStatus]);

  const remaining = Math.max(0, (shop?.estimatedMinutes ?? 10) - currentIndex * 2);
  const done = status === "completed";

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
      <div className="mx-auto max-w-lg">
        <div className="surface-card flex flex-col items-center p-8 text-center">
          <motion.span
            className={cn(
              "flex size-24 items-center justify-center rounded-4xl shadow-float",
              done
                ? "bg-success text-success-foreground"
                : "gradient-primary text-primary-foreground",
            )}
            animate={done ? { scale: [0.9, 1.05, 1] } : { scale: [1, 1.05, 1] }}
            transition={done ? { duration: 0.5 } : { duration: 1.6, repeat: Infinity }}
          >
            {done ? <Check className="size-12" strokeWidth={3} /> : <Printer className="size-10" />}
          </motion.span>
          <h2 className="mt-5 text-2xl font-extrabold">
            {done ? "Ready for collection" : timeline[Math.max(0, currentIndex)]?.label}
          </h2>
          <p className="mt-1 text-sm text-muted-foreground">
            {done
              ? `Collect your prints at ${shop?.name ?? "the shop"} with your token.`
              : `Estimated ${remaining} minute${remaining === 1 ? "" : "s"} remaining`}
          </p>
        </div>

        <ol className="mt-5 space-y-2">
          {timeline.map((item, index) => {
            const state =
              index < currentIndex ? "done" : index === currentIndex ? "active" : "todo";
            return (
              <li
                key={item.key}
                className={cn(
                  "surface-card flex items-center gap-4 p-4 transition-opacity",
                  state === "todo" && "opacity-50",
                )}
              >
                <span
                  className={cn(
                    "flex size-10 shrink-0 items-center justify-center rounded-2xl",
                    state === "done" && "bg-success text-success-foreground",
                    state === "active" && "gradient-primary text-primary-foreground shadow-glow",
                    state === "todo" && "bg-muted text-muted-foreground",
                  )}
                >
                  {state === "done" ? <Check className="size-5" /> : <Clock className="size-5" />}
                </span>
                <span className="min-w-0">
                  <span className="block text-sm font-bold">{item.label}</span>
                  <span className="block text-xs text-muted-foreground">{item.hint}</span>
                </span>
              </li>
            );
          })}
        </ol>
      </div>
    </StepShell>
  );
}
