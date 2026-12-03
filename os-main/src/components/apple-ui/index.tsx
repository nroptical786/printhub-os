import type { ReactNode } from "react";
import { ChevronRight, Search, X, type LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";

/* ─── AppleCard ─────────────────────────────────────────────────────── */

export interface AppleCardProps {
  children: ReactNode;
  className?: string;
  padding?: "none" | "sm" | "md" | "lg";
  interactive?: boolean;
  onClick?: () => void;
}

const cardPaddingMap: Record<NonNullable<AppleCardProps["padding"]>, string> = {
  none: "",
  sm: "p-3.5 md:p-4",
  md: "p-4 md:p-5",
  lg: "p-5 md:p-6",
};

export function AppleCard({
  children,
  className,
  padding = "md",
  interactive = false,
  onClick,
}: AppleCardProps) {
  return (
    <div
      onClick={onClick}
      className={cn(
        "rounded-[20px] border border-[#E5E5EA] bg-white shadow-[0_2px_10px_rgba(0,0,0,0.03)] dark:border-white/10 dark:bg-[#1C1C1E] dark:shadow-[0_4px_20px_rgba(0,0,0,0.35)]",
        interactive &&
          "cursor-pointer transition-all duration-150 hover:border-[#D1D1D6] hover:shadow-[0_6px_20px_rgba(0,0,0,0.06)] active:scale-[0.99] dark:hover:border-white/20",
        cardPaddingMap[padding],
        className,
      )}
    >
      {children}
    </div>
  );
}

/* ─── AppleMetricTile (Compact Apple Health / Fitness KPI) ──────────── */

export interface AppleMetricTileProps {
  label: string;
  value: ReactNode;
  icon: LucideIcon;
  iconTone?: string;
  delta?: string;
  className?: string;
}

export function AppleMetricTile({
  label,
  value,
  icon: Icon,
  iconTone = "bg-[#007AFF]/10 text-[#007AFF]",
  delta,
  className,
}: AppleMetricTileProps) {
  return (
    <div
      className={cn(
        "rounded-[20px] border border-[#E5E5EA] bg-white px-4 py-3.5 shadow-[0_2px_10px_rgba(0,0,0,0.03)] dark:border-white/10 dark:bg-[#1C1C1E] md:px-5 md:py-4",
        className,
      )}
    >
      <div className="flex items-center justify-between gap-2">
        <div className="flex min-w-0 items-center gap-2">
          <span
            className={cn(
              "inline-flex size-7 shrink-0 items-center justify-center rounded-lg",
              iconTone,
            )}
          >
            <Icon className="size-4" strokeWidth={1.85} />
          </span>
          <span className="truncate text-xs font-medium text-[#6E6E73] dark:text-[#8E8E93]">
            {label}
          </span>
        </div>
        {delta ? (
          <span className="shrink-0 text-[11px] font-semibold text-[#6E6E73] dark:text-[#8E8E93]">
            {delta}
          </span>
        ) : null}
      </div>
      <p className="tabular-nums mt-2 text-[26px] leading-tight font-bold tracking-tight text-[#1D1D1F] dark:text-white md:text-[28px]">
        {value}
      </p>
    </div>
  );
}

/* ─── AppleInsetList & AppleInsetRow (iOS Settings Grouped List) ─────── */

export interface AppleInsetListProps {
  title?: string;
  footer?: string;
  children: ReactNode;
  className?: string;
}

export function AppleInsetList({
  title,
  footer,
  children,
  className,
}: AppleInsetListProps) {
  return (
    <section className={cn("space-y-1.5", className)}>
      {title ? (
        <h3 className="px-4 text-[11px] font-semibold tracking-[0.06em] text-[#6E6E73] uppercase">
          {title}
        </h3>
      ) : null}
      <div className="divide-y divide-[#E5E5EA]/70 overflow-hidden rounded-[20px] border border-[#E5E5EA] bg-white shadow-[0_2px_10px_rgba(0,0,0,0.03)] dark:divide-white/10 dark:border-white/10 dark:bg-[#1C1C1E]">
        {children}
      </div>
      {footer ? (
        <p className="px-4 text-xs text-[#6E6E73]">{footer}</p>
      ) : null}
    </section>
  );
}

export interface AppleInsetRowProps {
  icon?: LucideIcon;
  iconTone?: string;
  title: ReactNode;
  subtitle?: ReactNode;
  trailing?: ReactNode;
  chevron?: boolean;
  onClick?: () => void;
  className?: string;
}

export function AppleInsetRow({
  icon: Icon,
  iconTone = "bg-[#007AFF]/10 text-[#007AFF]",
  title,
  subtitle,
  trailing,
  chevron = false,
  onClick,
  className,
}: AppleInsetRowProps) {
  const Tag = onClick ? "button" : "div";
  return (
    <Tag
      type={onClick ? "button" : undefined}
      onClick={onClick}
      className={cn(
        "flex min-h-[52px] w-full items-center justify-between gap-3 px-4 py-3 text-left",
        onClick && "transition-colors hover:bg-[#F5F5F7]/70 active:bg-[#E5E5EA]/50",
        className,
      )}
    >
      <div className="flex min-w-0 items-center gap-3">
        {Icon ? (
          <span
            className={cn(
              "inline-flex size-8 shrink-0 items-center justify-center rounded-xl",
              iconTone,
            )}
          >
            <Icon className="size-4" strokeWidth={1.75} />
          </span>
        ) : null}
        <div className="min-w-0">
          <div className="truncate text-[14px] font-medium text-[#1D1D1F]">
            {title}
          </div>
          {subtitle ? (
            <div className="truncate text-xs text-[#6E6E73]">{subtitle}</div>
          ) : null}
        </div>
      </div>
      <div className="flex shrink-0 items-center gap-2">
        {trailing}
        {chevron ? (
          <ChevronRight className="size-4 text-[#8E8E93]" strokeWidth={1.75} />
        ) : null}
      </div>
    </Tag>
  );
}

/* ─── AppleSegmentedControl ─────────────────────────────────────────── */

export interface AppleSegmentOption<T extends string> {
  value: T;
  label: string;
  count?: number;
}

export interface AppleSegmentedControlProps<T extends string> {
  options: AppleSegmentOption<T>[];
  value: T;
  onChange: (value: T) => void;
  className?: string;
  fullWidth?: boolean;
}

export function AppleSegmentedControl<T extends string>({
  options,
  value,
  onChange,
  className,
  fullWidth = false,
}: AppleSegmentedControlProps<T>) {
  return (
    <div
      role="tablist"
      className={cn(
        "inline-flex items-center gap-0.5 rounded-full bg-[#E5E5EA]/75 p-1 dark:bg-[#2C2C2E]",
        fullWidth && "w-full",
        className,
      )}
    >
      {options.map((opt) => {
        const active = opt.value === value;
        return (
          <button
            key={opt.value}
            type="button"
            role="tab"
            aria-selected={active}
            onClick={() => onChange(opt.value)}
            className={cn(
              "inline-flex min-h-[36px] items-center justify-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-semibold transition-all whitespace-nowrap",
              fullWidth && "flex-1",
              active
                ? "bg-white text-[#1D1D1F] shadow-[0_1px_4px_rgba(0,0,0,0.08)] dark:bg-[#3A3A3C] dark:text-white"
                : "text-[#6E6E73] hover:text-[#1D1D1F] dark:text-[#AEAEB2] dark:hover:text-white",
            )}
          >
            <span>{opt.label}</span>
            {typeof opt.count === "number" ? (
              <span
                className={cn(
                  "tabular-nums rounded-full px-1.5 py-0.5 text-[10px] font-semibold",
                  active
                    ? "bg-[#F5F5F7] text-[#1D1D1F]"
                    : "bg-black/[0.06] text-[#6E6E73]",
                )}
              >
                {opt.count}
              </span>
            ) : null}
          </button>
        );
      })}
    </div>
  );
}

/* ─── AppleSearchBar ────────────────────────────────────────────────── */

export interface AppleSearchBarProps {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  className?: string;
}

export function AppleSearchBar({
  value,
  onChange,
  placeholder = "Search...",
  className,
}: AppleSearchBarProps) {
  return (
    <div
      className={cn(
        "relative flex min-h-[44px] items-center rounded-full border border-transparent bg-[#E5E5EA]/65 px-3.5 transition-all focus-within:border-[#007AFF]/40 focus-within:bg-white focus-within:ring-2 focus-within:ring-[#007AFF]/15",
        className,
      )}
    >
      <Search className="size-4 shrink-0 text-[#8E8E93]" strokeWidth={1.75} />
      <input
        type="search"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className="w-full bg-transparent px-2.5 py-2 text-[14px] text-[#1D1D1F] placeholder:text-[#8E8E93] focus:outline-none"
      />
      {value ? (
        <button
          type="button"
          onClick={() => onChange("")}
          aria-label="Clear search"
          className="inline-flex size-6 shrink-0 items-center justify-center rounded-full bg-[#8E8E93]/20 text-[#6E6E73] hover:bg-[#8E8E93]/30"
        >
          <X className="size-3.5" strokeWidth={2} />
        </button>
      ) : null}
    </div>
  );
}

/* ─── AppleStatusPill ───────────────────────────────────────────────── */

export type AppleStatusTone =
  | "blue"
  | "green"
  | "amber"
  | "red"
  | "purple"
  | "gray";

const pillToneMap: Record<AppleStatusTone, string> = {
  blue: "bg-[#007AFF]/10 text-[#007AFF] border-[#007AFF]/15",
  green: "bg-[#34C759]/12 text-[#248A3D] border-[#34C759]/20",
  amber: "bg-[#FF9500]/12 text-[#B25000] border-[#FF9500]/20",
  red: "bg-[#FF3B30]/10 text-[#D70015] border-[#FF3B30]/20",
  purple: "bg-[#AF52DE]/12 text-[#8944AB] border-[#AF52DE]/20",
  gray: "bg-[#8E8E93]/12 text-[#6E6E73] border-[#8E8E93]/15",
};

export function AppleStatusPill({
  children,
  tone = "gray",
  dot = false,
  className,
}: {
  children: ReactNode;
  tone?: AppleStatusTone;
  dot?: boolean;
  className?: string;
}) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[11px] font-semibold whitespace-nowrap",
        pillToneMap[tone],
        className,
      )}
    >
      {dot ? (
        <span
          className={cn(
            "size-1.5 rounded-full",
            tone === "green" && "bg-[#34C759]",
            tone === "blue" && "bg-[#007AFF]",
            tone === "amber" && "bg-[#FF9500]",
            tone === "red" && "bg-[#FF3B30]",
            tone === "purple" && "bg-[#AF52DE]",
            tone === "gray" && "bg-[#8E8E93]",
          )}
        />
      ) : null}
      {children}
    </span>
  );
}

/* ─── AppleEmptyState ───────────────────────────────────────────────── */

export function AppleEmptyState({
  icon: Icon,
  title,
  description,
  action,
  className,
}: {
  icon: LucideIcon;
  title: string;
  description?: string;
  action?: ReactNode;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "flex flex-col items-center justify-center rounded-[20px] border border-dashed border-[#D1D1D6] bg-white/70 px-6 py-12 text-center",
        className,
      )}
    >
      <span className="inline-flex size-12 items-center justify-center rounded-2xl bg-[#F5F5F7] text-[#8E8E93]">
        <Icon className="size-6" strokeWidth={1.75} />
      </span>
      <h3 className="mt-3.5 text-[15px] font-semibold text-[#1D1D1F]">
        {title}
      </h3>
      {description ? (
        <p className="mt-1 max-w-sm text-xs leading-relaxed text-[#6E6E73]">
          {description}
        </p>
      ) : null}
      {action ? <div className="mt-4">{action}</div> : null}
    </div>
  );
}

/* ─── ApplePageHeader ───────────────────────────────────────────────── */

export function ApplePageHeader({
  title,
  subtitle,
  actions,
  className,
}: {
  title: string;
  subtitle?: string;
  actions?: ReactNode;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between",
        className,
      )}
    >
      <div>
        <h1 className="text-[28px] leading-tight font-bold tracking-tight text-[#1D1D1F] md:text-[32px]">
          {title}
        </h1>
        {subtitle ? (
          <p className="mt-1 text-sm text-[#6E6E73]">{subtitle}</p>
        ) : null}
      </div>
      {actions ? (
        <div className="flex flex-wrap items-center gap-2">{actions}</div>
      ) : null}
    </div>
  );
}
