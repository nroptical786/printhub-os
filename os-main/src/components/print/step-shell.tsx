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
          <Button
            variant="outline"
            size="icon"
            onClick={onBack}
            aria-label="Go back"
            className="size-11 shrink-0 rounded-full border-[#E5E5EA] bg-white text-[#1D1D1F] shadow-xs hover:bg-[#F5F5F7]"
          >
            <ArrowLeft className="size-4" strokeWidth={1.75} />
          </Button>
        ) : null}
        <div className="min-w-0 flex-1">
          <h1 className="truncate text-xl font-bold tracking-tight text-[#1D1D1F] md:text-2xl">
            {title}
          </h1>
          {subtitle && (
            <p className="truncate text-xs text-[#6E6E73] md:text-sm">{subtitle}</p>
          )}
        </div>
      </div>

      <div
        className="mt-4 h-1.5 w-full overflow-hidden rounded-full bg-[#E5E5EA]"
        role="progressbar"
        aria-valuenow={Math.round(progress)}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-label="Print workflow progress"
      >
        <motion.div
          className="h-full rounded-full bg-[#007AFF]"
          animate={{ width: `${progress}%` }}
          transition={{ type: "spring", stiffness: 200, damping: 30 }}
        />
      </div>

      <div className="mt-6">{children}</div>
      {footer && (
        <div className="sticky bottom-[calc(88px+env(safe-area-inset-bottom))] z-30 mt-8 md:bottom-4">
          <div className="liquid-glass-bar rounded-[24px] p-3">{footer}</div>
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
                "min-h-[48px] rounded-2xl border px-3 py-2.5 text-sm font-semibold transition-all active:scale-[0.98]",
                active
                  ? "border-[#007AFF] bg-[#007AFF] text-white shadow-[0_4px_14px_rgba(0,122,255,0.28)]"
                  : "border-[#E5E5EA] bg-white text-[#1D1D1F] hover:border-[#007AFF]/40 hover:bg-[#F5F5F7]",
              )}
            >
              <span className="block">{option.label}</span>
              {option.hint && (
                <span
                  className={cn(
                    "mt-0.5 block text-[11px] font-medium",
                    active ? "text-white/80" : "text-[#6E6E73]",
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
