import { Link, useRouterState } from "@tanstack/react-router";
import { Sparkles } from "lucide-react";

import { cn } from "@/lib/utils";

interface SpecialFeaturesNavDropdownProps {
  clipboardPath: string;
  onItemClick?: () => void;
  className?: string;
}

export function SpecialFeaturesNavDropdown({
  clipboardPath,
  onItemClick,
  className,
}: SpecialFeaturesNavDropdownProps) {
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const isOnClipboardRoute = pathname === clipboardPath || pathname.startsWith(`${clipboardPath}/`);

  return (
    <div className={cn("w-full transition-all duration-200", className)}>
      <Link
        to={clipboardPath}
        onClick={onItemClick}
        aria-current={isOnClipboardRoute ? "page" : undefined}
        className={cn(
          "group flex w-full items-center gap-3 rounded-3xl px-4 py-2.5 text-sm font-semibold transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/50",
          isOnClipboardRoute
            ? "bg-primary-soft text-primary font-bold shadow-xs border border-primary/20"
            : "text-muted-foreground hover:bg-accent/60 hover:text-foreground",
        )}
      >
          <Sparkles
          className={cn(
            "size-4 shrink-0 transition-transform duration-200 group-hover:scale-110",
            isOnClipboardRoute ? "text-primary" : "text-amber-500",
          )}
          strokeWidth={2}
        />
      <span className="truncate">Special Features</span>
    </Link>
    </div >
  );
}
