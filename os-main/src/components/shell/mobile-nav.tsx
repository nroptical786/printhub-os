import { Link, useNavigate, useRouterState } from "@tanstack/react-router";
import { useState } from "react";
import {
  ChevronRight,
  LogOut,
  MoreHorizontal,
  Plus,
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
  toolsLabel = "Tools",
  servicesTo,
  servicesLabel = "Services",
  centerAction,
  moreTitle,
  moreItems,
  showLogout = false,
  showDemoReset = false,
}: {
  items: [NavItem, NavItem, NavItem, NavItem]; // Positions 1, 2, 4, 5
  toolsTo?: string;
  toolsLabel?: string;
  servicesTo?: string;
  servicesLabel?: string;
  centerAction?: {
    to: string;
    label: string;
    icon?: LucideIcon;
  };
  moreTitle: string;
  moreItems: MoreMenuItem[];
  showLogout?: boolean;
  showDemoReset?: boolean;
}) {
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const navigate = useNavigate();
  const { logout, resetDemoData } = useDemo();
  const [moreOpen, setMoreOpen] = useState(false);

  const isActive = (item: NavItem) =>
    item.exact ? pathname === item.to : pathname === item.to || pathname.startsWith(`${item.to}/`);

  const effectiveCenter = centerAction || (toolsTo ? { to: toolsTo, label: toolsLabel, icon: Plus } : null);
  const centerActive = effectiveCenter
    ? pathname === effectiveCenter.to || pathname.startsWith(`${effectiveCenter.to}/`)
    : false;
  const CenterIcon = effectiveCenter?.icon || Plus;

  // Positions: [0]=Home, [1]=Secondary, CENTER=Action, [2]=Activity/Profile, [3] is used in More
  const pos1 = items[0];
  const pos2 = items[1];
  const pos4 = items[2];

  const renderTab = (item: NavItem) => {
    const active = isActive(item);
    const Icon = item.icon;
    return (
      <Link
        key={item.to}
        to={item.to}
        aria-current={active ? "page" : undefined}
        className={cn(
          "flex min-h-[48px] flex-1 flex-col items-center justify-center gap-0.5 rounded-2xl px-1 py-1.5 transition-colors",
          active ? "text-primary" : "text-muted-foreground hover:text-foreground",
        )}
      >
        <Icon className="size-[20px]" strokeWidth={active ? 2.4 : 1.9} />
        <span className={cn("text-[10px] leading-tight truncate max-w-[64px]", active ? "font-bold" : "font-semibold")}>
          {item.label}
        </span>
      </Link>
    );
  };

  return (
    <>
      <nav
        aria-label="Mobile navigation"
        className="fixed inset-x-0 bottom-0 z-50 border-t border-border/80 bg-card/95 backdrop-blur-md pb-[max(0.5rem,env(safe-area-inset-bottom))] md:hidden"
      >
        <div className="mx-auto grid max-w-md grid-cols-5 items-end px-2 pt-1.5">
          {/* Position 1 */}
          {renderTab(pos1)}

          {/* Position 2 */}
          {renderTab(pos2)}

                {/* Position 3: Center Action */}
                {effectiveCenter ? (
                  <div className="flex flex-col items-center justify-end pb-1">
                    <Link
                      to={effectiveCenter.to}
                      aria-label={effectiveCenter.label}
                      aria-current={centerActive ? "page" : undefined}
                      className="flex flex-col items-center gap-0.5"
                    >
          <span
            className={cn(
              "gradient-primary -mt-5 flex size-12 items-center justify-center rounded-full text-white shadow-glow ring-4 ring-background transition-transform active:scale-95",
              centerActive && "ring-primary/25",
            )}
          >
            <CenterIcon className="size-6" strokeWidth={2.5} />
          </span>
          <span
            className={cn(
              "text-[10px] leading-tight",
              centerActive ? "font-bold text-primary" : "font-semibold text-muted-foreground",
            )}
          >
            {effectiveCenter.label}
          </span>
        </Link>
      </div>
      ) : (
      <div className="flex-1" />
          )}

      {/* Position 4 */}
      {renderTab(pos4)}

      {/* Position 5: More */}
      <button
        type="button"
        onClick={() => setMoreOpen(true)}
        aria-label="More options"
        aria-expanded={moreOpen}
        className={cn(
          "flex min-h-[48px] flex-1 flex-col items-center justify-center gap-0.5 rounded-2xl px-1 py-1.5 transition-colors",
          moreOpen ? "text-primary" : "text-muted-foreground hover:text-foreground",
        )}
      >
        <MoreHorizontal className="size-[20px]" strokeWidth={2} />
        <span className="text-[10px] font-semibold leading-tight">More</span>
      </button>
    </div >
      </nav >

    <Sheet open={moreOpen} onOpenChange={setMoreOpen}>
      <SheetContent side="bottom" className="rounded-t-4xl border-t border-border bg-card px-4 pb-8 pt-5">
        <SheetHeader className="pb-3 text-left">
          <SheetTitle className="text-lg font-extrabold">{moreTitle}</SheetTitle>
        </SheetHeader>

        <div className="max-h-[65vh] space-y-1.5 overflow-y-auto pr-1">
          {toolsTo && (
            <div className="mb-2 pb-2 border-b border-border/60">
              <ShopToolsNavDropdown
                toolsBasePath={toolsTo}
                label="Shop Tools Ecosystem"
                onItemClick={() => setMoreOpen(false)}
              />
            </div>
          )}
          {servicesTo && (
            <div className="mb-2 pb-2 border-b border-border/60">
              <ServicesNavDropdown
                servicesBasePath={servicesTo}
                label={servicesLabel}
                onItemClick={() => setMoreOpen(false)}
              />
            </div>
          )}
          {moreItems.map((item) => {
            const Icon = item.icon;
            if (item.to) {
              return (
                <Link
                  key={item.label}
                  to={item.to}
                  onClick={() => setMoreOpen(false)}
                  className="flex items-center justify-between rounded-2xl px-3.5 py-3 transition-colors hover:bg-muted/70"
                >
                  <div className="flex items-center gap-3">
                    <span className="inline-flex size-9 items-center justify-center rounded-xl bg-primary-soft text-primary">
                      <Icon className="size-4" />
                    </span>
                    <div>
                      <p className="text-sm font-bold text-foreground">{item.label}</p>
                      {item.detail && <p className="text-xs text-muted-foreground">{item.detail}</p>}
                    </div>
                  </div>
                  <ChevronRight className="size-4 text-muted-foreground" />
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
                className="flex w-full items-center justify-between rounded-2xl px-3.5 py-3 text-left transition-colors hover:bg-muted/70"
              >
                <div className="flex items-center gap-3">
                  <span className="inline-flex size-9 items-center justify-center rounded-xl bg-primary-soft text-primary">
                    <Icon className="size-4" />
                  </span>
                  <div>
                    <p className="text-sm font-bold text-foreground">{item.label}</p>
                    {item.detail && <p className="text-xs text-muted-foreground">{item.detail}</p>}
                  </div>
                </div>
                <ChevronRight className="size-4 text-muted-foreground" />
              </button>
            );
          })}

          {showDemoReset && (
            <button
              type="button"
              onClick={() => {
                resetDemoData();
                setMoreOpen(false);
                toast.success("Demo data reset to initial state");
              }}
              className="flex w-full items-center justify-between rounded-2xl px-3.5 py-3 text-left transition-colors hover:bg-muted/70"
            >
              <div className="flex items-center gap-3">
                <span className="inline-flex size-9 items-center justify-center rounded-xl bg-amber-500/10 text-amber-600">
                  <RotateCcw className="size-4" />
                </span>
                <div>
                  <p className="text-sm font-bold text-foreground">Reset Demo Data</p>
                  <p className="text-xs text-muted-foreground">Restore sample shops, orders & stock</p>
                </div>
              </div>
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
              className="flex w-full items-center gap-3 rounded-2xl px-3.5 py-3 text-left text-destructive transition-colors hover:bg-destructive/10"
            >
              <span className="inline-flex size-9 items-center justify-center rounded-xl bg-destructive/10 text-destructive">
                <LogOut className="size-4" />
              </span>
              <div>
                <p className="text-sm font-bold">Sign Out</p>
                <p className="text-xs text-destructive/80">Switch account or return to login</p>
              </div>
            </button>
          )}
        </div>
      </SheetContent>
    </Sheet>
    </>
  );
}
