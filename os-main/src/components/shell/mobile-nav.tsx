import { Link, useNavigate, useRouterState } from "@tanstack/react-router";
import { useState } from "react";
import {
  ChevronRight,
  LogOut,
  MoreHorizontal,
  RotateCcw,
  type LucideIcon,
} from "lucide-react";
import { toast } from "sonner";

import { Sheet, SheetContent, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { ShopToolsNavDropdown } from "@/components/shell/shop-tools-nav-dropdown";
import { ServicesNavDropdown } from "@/components/shell/services-nav-dropdown";
import { useDemo } from "@/demo/store";
import { cn } from "@/lib/utils";

export interface NavItem {
  to: string;
  label: string;
  icon: LucideIcon;
  exact?: boolean;
  badge?: number;
}

export interface MoreMenuItem {
  to?: string;
  label: string;
  detail?: string;
  icon: LucideIcon;
  onClick?: () => void;
}

export function MobileBottomNav({
  items,
  toolsTo,
  servicesTo,
  moreTitle = "Menu",
  moreItems = [],
  showMore = true,
  showLogout = false,
  showDemoReset = false,
}: {
  items: NavItem[];
  toolsTo?: string;
  toolsLabel?: string;
  servicesTo?: string;
  servicesLabel?: string;
  centerAction?: {
    to: string;
    label: string;
    icon?: LucideIcon;
  };
  moreTitle?: string;
  moreItems?: MoreMenuItem[];
  showMore?: boolean;
  showLogout?: boolean;
  showDemoReset?: boolean;
}) {
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const navigate = useNavigate();
  const { logout, resetDemoData } = useDemo();
  const [moreOpen, setMoreOpen] = useState(false);

  const isActive = (item: NavItem) =>
    item.exact ? pathname === item.to : pathname === item.to || pathname.startsWith(`${item.to}/`);

  const colCount = items.length + (showMore ? 1 : 0);

  return (
    <>
      <nav
        aria-label="Mobile navigation"
        className="fixed inset-x-4 bottom-[max(12px,env(safe-area-inset-bottom))] z-40 mx-auto max-w-md rounded-full liquid-glass-bar px-2 py-1.5 md:hidden"
      >
        <div
          className="grid items-center gap-1"
          style={{ gridTemplateColumns: `repeat(${colCount}, minmax(0, 1fr))` }}
        >
          {items.map((item) => {
            const active = isActive(item);
            const Icon = item.icon;
            return (
              <Link
                key={item.to + item.label}
                to={item.to}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "relative flex min-h-[44px] min-w-[44px] flex-col items-center justify-center gap-0.5 rounded-full px-2 py-1 transition-all duration-200 active:scale-95",
                  active
                    ? "bg-[#007AFF]/12 text-[#007AFF]"
                    : "text-[#6E6E73] hover:text-[#1D1D1F]",
                )}
              >
                <span className="relative">
                  <Icon className="size-[20px]" strokeWidth={active ? 2.3 : 1.9} />
                  {typeof item.badge === "number" && item.badge > 0 && (
                    <span className="tabular-nums absolute -right-2.5 -top-1.5 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-[#FF3B30] px-1 text-[10px] font-bold text-white">
                      {item.badge}
                    </span>
                  )}
                </span>
                <span
                  className={cn(
                    "max-w-[68px] truncate text-[10px] leading-tight",
                    active ? "font-bold" : "font-medium",
                  )}
                >
                  {item.label}
                </span>
              </Link>
            );
          })}

          {showMore && (
            <button
              type="button"
              onClick={() => setMoreOpen(true)}
              aria-label="More options"
              aria-expanded={moreOpen}
              className={cn(
                "flex min-h-[44px] min-w-[44px] flex-col items-center justify-center gap-0.5 rounded-full px-2 py-1 transition-all duration-200 active:scale-95",
                moreOpen
                  ? "bg-[#007AFF]/12 text-[#007AFF]"
                  : "text-[#6E6E73] hover:text-[#1D1D1F]",
              )}
            >
              <MoreHorizontal className="size-[20px]" strokeWidth={2} />
              <span className="text-[10px] font-medium leading-tight">More</span>
            </button>
          )}
        </div>
      </nav>

      {showMore && (
        <Sheet open={moreOpen} onOpenChange={setMoreOpen}>
          <SheetContent
            side="bottom"
            className="rounded-t-[28px] border-t border-[#E5E5EA] bg-[#F2F2F7] px-4 pb-[max(24px,env(safe-area-inset-bottom))] pt-5"
          >
            <SheetHeader className="pb-3 text-left">
              <SheetTitle className="text-lg font-bold tracking-tight text-[#1D1D1F]">
                {moreTitle}
              </SheetTitle>
            </SheetHeader>

            <div className="max-h-[65vh] space-y-2 overflow-y-auto pr-1">
              {toolsTo && (
                <div className="rounded-2xl border border-[#E5E5EA] bg-white p-1.5">
                  <ShopToolsNavDropdown
                    toolsBasePath={toolsTo}
                    onSelect={() => setMoreOpen(false)}
                  />
                </div>
              )}

              {servicesTo && (
                <div className="rounded-2xl border border-[#E5E5EA] bg-white p-1.5">
                  <ServicesNavDropdown
                    servicesBasePath={servicesTo}
                    onSelect={() => setMoreOpen(false)}
                  />
                </div>
              )}

              {moreItems.length > 0 && (
                <div className="divide-y divide-[#E5E5EA] overflow-hidden rounded-2xl border border-[#E5E5EA] bg-white">
                  {moreItems.map((item) => {
                    const Icon = item.icon;
                    if (item.to) {
                      return (
                        <Link
                          key={item.label}
                          to={item.to}
                          onClick={() => setMoreOpen(false)}
                          className="flex min-h-[48px] items-center gap-3 px-3.5 py-2.5 transition-colors active:bg-[#F2F2F7]"
                        >
                          <span className="flex size-8 shrink-0 items-center justify-center rounded-xl bg-[#007AFF]/10 text-[#007AFF]">
                            <Icon className="size-4" />
                          </span>
                          <div className="min-w-0 flex-1">
                            <p className="truncate text-sm font-semibold text-[#1D1D1F]">
                              {item.label}
                            </p>
                            {item.detail && (
                              <p className="truncate text-xs text-[#6E6E73]">{item.detail}</p>
                            )}
                          </div>
                          <ChevronRight className="size-4 shrink-0 text-[#8E8E93]" />
                        </Link>
                      );
                    }
                    return (
                      <button
                        key={item.label}
                        type="button"
                        onClick={() => {
                          setMoreOpen(false);
                          item.onClick?.();
                        }}
                        className="flex min-h-[48px] w-full items-center gap-3 px-3.5 py-2.5 text-left transition-colors active:bg-[#F2F2F7]"
                      >
                        <span className="flex size-8 shrink-0 items-center justify-center rounded-xl bg-[#007AFF]/10 text-[#007AFF]">
                          <Icon className="size-4" />
                        </span>
                        <div className="min-w-0 flex-1">
                          <p className="truncate text-sm font-semibold text-[#1D1D1F]">
                            {item.label}
                          </p>
                          {item.detail && (
                            <p className="truncate text-xs text-[#6E6E73]">{item.detail}</p>
                          )}
                        </div>
                      </button>
                    );
                  })}
                </div>
              )}

              {(showDemoReset || showLogout) && (
                <div className="divide-y divide-[#E5E5EA] overflow-hidden rounded-2xl border border-[#E5E5EA] bg-white">
                  {showDemoReset && (
                    <button
                      type="button"
                      onClick={() => {
                        resetDemoData();
                        setMoreOpen(false);
                        toast.success("Demo data reset");
                      }}
                      className="flex min-h-[48px] w-full items-center gap-3 px-3.5 py-2.5 text-sm font-semibold text-[#1D1D1F] active:bg-[#F2F2F7]"
                    >
                      <RotateCcw className="size-4 text-[#6E6E73]" />
                      Reset Demo Data
                    </button>
                  )}
                  {showLogout && (
                    <button
                      type="button"
                      onClick={() => {
                        logout();
                        setMoreOpen(false);
                        toast.success("Signed out");
                        void navigate({ to: "/auth" });
                      }}
                      className="flex min-h-[48px] w-full items-center gap-3 px-3.5 py-2.5 text-sm font-semibold text-[#FF3B30] active:bg-[#F2F2F7]"
                    >
                      <LogOut className="size-4" />
                      Sign out
                    </button>
                  )}
                </div>
              )}
            </div>
          </SheetContent>
        </Sheet>
      )}
    </>
  );
}
