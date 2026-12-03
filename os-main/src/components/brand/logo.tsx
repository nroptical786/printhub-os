import { cn } from "@/lib/utils";

export function LogoMark({
  className,
  inverted = false,
}: {
  className?: string;
  inverted?: boolean;
}) {
  return (
    <span
      className={cn(
        "inline-flex shrink-0 items-center justify-center overflow-hidden rounded-[22%] select-none",
        inverted && "ring-1 ring-white/25",
        className,
      )}
      aria-hidden="true"
    >
      <img
        src="/skipprint-icon.png"
        alt="SkipPrint"
        className="size-full object-contain"
        draggable={false}
      />
    </span>
  );
}

export function Logo({
  className,
  compact = false,
  inverted = false,
  subtitle = "Counter & Document OS",
}: {
  className?: string;
  compact?: boolean;
  inverted?: boolean;
  subtitle?: string;
}) {
  return (
    <div className={cn("inline-flex items-center gap-2.5 select-none", className)}>
      <LogoMark className="size-9 md:size-10" inverted={inverted} />
      {!compact && (
        <div className="leading-none">
          <p className="text-[17px] font-bold tracking-tight">
            <span className={inverted ? "text-white" : "text-[#1D1D1F] dark:text-white"}>
              Skip
            </span>
            <span className={inverted ? "text-[#5AC8FA]" : "text-[#007AFF] dark:text-[#0A84FF]"}>
              Print
            </span>
          </p>
          {subtitle ? (
            <p
              className={cn(
                "mt-0.5 text-[11px] font-medium",
                inverted ? "text-white/75" : "text-[#6E6E73] dark:text-[#8E8E93]",
              )}
            >
              {subtitle}
            </p>
          ) : null}
        </div>
      )}
    </div>
  );
}
