import { ArrowLeft } from "lucide-react";
import { motion } from "motion/react";

import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import type { PrintStep } from "@/lib/print/types";

export const stepOrder: PrintStep[] = [
  "pin",
  "connecting",
  "upload",
  "processing",
  "preview",
  "editor",
  "settings",
  "payment",
  "receipt",
  "status",
];

export function StepShell({
  title,
  subtitle,
  step,
  onBack,
  children,
  footer,
}: {
  title: string;
  subtitle?: string | undefined;
  step: PrintStep;
  onBack?: (() => void) | undefined;
  children: React.ReactNode;
  footer?: React.ReactNode | undefined;
}) {
  const progress = ((stepOrder.indexOf(step) + 1) / stepOrder.length) * 100;

  return (
    <div className="mx-auto w-full max-w-4xl px-4 pb-36 pt-6 md:px-8 md:pb-16 md:pt-10">
      <div className="flex items-center gap-3">
        {onBack ? (
          <Button variant="glass" size="icon" onClick={onBack} aria-label="Go back">
            <ArrowLeft />
          </Button>
        ) : null}
        <div className="min-w-0 flex-1">
          <h1 className="truncate text-xl font-extrabold md:text-2xl">{title}</h1>
          {subtitle && (
            <p className="truncate text-xs text-muted-foreground md:text-sm">{subtitle}</p>
          )}
        </div>
      </div>

      <div
        className="mt-4 h-1.5 w-full overflow-hidden rounded-full bg-primary-soft"
        role="progressbar"
        aria-valuenow={Math.round(progress)}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-label="Print workflow progress"
      >
        <motion.div
          className="gradient-primary h-full rounded-full"
          animate={{ width: `${progress}%` }}
          transition={{ type: "spring", stiffness: 200, damping: 30 }}
        />
      </div>

      <div className="mt-6">{children}</div>
      {footer && (
        <div className="sticky bottom-24 z-30 mt-8 md:bottom-4">
          <div className="glass-strong rounded-4xl p-3 shadow-float">{footer}</div>
        </div>
      )}
    </div>
  );
}

export function OptionGroup<T extends string | number>({
  label,
  value,
  options,
  onChange,
  columns = 2,
}: {
  label: string;
  value: T;
  options: { value: T; label: string; hint?: string }[];
  onChange: (value: T) => void;
  columns?: 2 | 3 | 4;
}) {
  return (
    <fieldset>
      <legend className="mb-2 text-xs font-bold uppercase tracking-wider text-muted-foreground">
        {label}
      </legend>
      <div
        className={cn(
          "grid gap-2",
          columns === 2 && "grid-cols-2",
          columns === 3 && "grid-cols-3",
          columns === 4 && "grid-cols-2 sm:grid-cols-4",
        )}
      >
        {options.map((option) => {
          const active = option.value === value;
          return (
            <button
              key={String(option.value)}
              type="button"
              aria-pressed={active}
              onClick={() => onChange(option.value)}
              className={cn(
                "rounded-3xl border px-3 py-3 text-sm font-semibold transition-all active:scale-[0.97]",
                active
                  ? "gradient-primary border-transparent text-primary-foreground shadow-glow"
                  : "border-border bg-card/70 text-foreground hover:border-primary/40 hover:bg-accent/60",
              )}
            >
              <span className="block">{option.label}</span>
              {option.hint && (
                <span
                  className={cn(
                    "mt-0.5 block text-[11px] font-medium",
                    active ? "text-primary-foreground/80" : "text-muted-foreground",
                  )}
                >
                  {option.hint}
                </span>
              )}
            </button>
          );
        })}
      </div>
    </fieldset>
  );
}
