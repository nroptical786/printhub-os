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
          "inline-flex shrink-0 items-center justify-center rounded-2xl select-none",
          inverted
            ? "bg-white text-primary shadow-soft"
            : "gradient-primary text-primary-foreground shadow-glow",
          className,
        )}
        aria-hidden="true"
      >
        <svg viewBox="0 0 24 24" fill="none" className="h-[58%] w-[58%]">
          <path
            d="M7 8V4.6c0-.33.27-.6.6-.6h8.8c.33 0 .6.27.6.6V8"
            stroke="currentColor"
            strokeWidth="1.9"
            strokeLinecap="round"
          />
          <rect
            x="3.5"
            y="8"
            width="17"
            height="8"
            rx="2.4"
            stroke="currentColor"
            strokeWidth="1.9"
          />
          <path
            d="M7 13.5h10v5.9c0 .33-.27.6-.6.6H7.6a.6.6 0 0 1-.6-.6V13.5Z"
            fill="currentColor"
            opacity=".95"
          />
          <circle cx="17.5" cy="11.2" r="0.9" fill="currentColor" />
        </svg>
      </span>
    );
  }

    export function Logo({
      className,
      compact = false,
      inverted = false,
      subtitle = "Smart Print",
    }: {
      className?: string;
      compact?: boolean;
      inverted?: boolean;
      subtitle?: string;
    }) {
      return (
          <div className={cn("inline-flex items-center gap-2.5 select-none", className)}>
            <LogoMark className="size-10" inverted={inverted} />
            {!compact && (
              <div className="leading-none">
                <p
                  className={cn(
                    "text-[17px] font-extrabold tracking-tight",
                    inverted ? "text-white" : "text-foreground",
                  )}
                >
                  Shop OS
                </p>
                <p
                  className={cn(
                    "mt-1 text-[11px] font-semibold",
                    inverted ? "text-white/80" : "text-muted-foreground",
                  )}
                >
                  {subtitle}
                </p>
              </div>
            )}
          </div>
          );
}
