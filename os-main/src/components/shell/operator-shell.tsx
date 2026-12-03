import { Link, useNavigate, useRouterState } from "@tanstack/react-router";
import { useState } from "react";
import {
  ArrowLeft,
  Home,
  Landmark,
  LogOut,
  MoreHorizontal,
  Package,
  PanelLeftClose,
  PanelLeftOpen,
  Plus,
  Printer,
  RotateCcw,
  Settings,
  Sliders,
  Sparkles,
  UserRound,
  Users,
  Wrench,
} from "lucide-react";
import { toast } from "sonner";

import { LogoMark } from "@/components/brand/logo";
import { MobileBottomNav } from "@/components/shell/mobile-nav";
import { ShopToolsNavDropdown } from "@/components/shell/shop-tools-nav-dropdown";
import { ServicesNavDropdown } from "@/components/shell/services-nav-dropdown";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Switch } from "@/components/ui/switch";
import { useDemo } from "@/demo/store";
import { useOperator } from "@/lib/operator/store";
import { cn } from "@/lib/utils";

function isActive(pathname: string, to: string) {
  return to === "/operator" ? pathname === "/operator" : pathname.startsWith(to);
}

export function OperatorShell({ children }: { children: React.ReactNode }) {
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const [collapsed, setCollapsed] = useState(false);
  const { jobs } = useOperator();
  const live = jobs.filter((j) => j.status !== "completed").length;
  const sfActive =
    pathname.startsWith("/operator/special-features") ||
    pathname.startsWith("/operator/clipboard");

  return (
    <div className="min-h-screen bg-[#F5F5F7] text-[#1D1D1F] dark:bg-black dark:text-[#F5F5F7]">
      {/* Frosted-Glass Collapsible Sidebar (Desktop >= 768px) */}
      <aside
        className={cn(
          "fixed left-3 top-3 bottom-3 z-40 hidden flex-col transition-all duration-200 md:flex",
          collapsed ? "w-[76px]" : "w-[244px]",
        )}
      >
        <div className="liquid-glass-bar flex h-full flex-col rounded-[24px] p-3.5">
          {/* Header: Printer Squircle + SkipPrint + DEMO + Collapse Toggle */}
          <div className="mb-4 flex items-center justify-between gap-2 px-1">
            <Link to="/operator" className="flex min-w-0 items-center gap-2.5">
              <LogoMark className="size-8 shrink-0 rounded-xl" />
              {!collapsed && (
                <div className="min-w-0 leading-tight">
                  <div className="flex items-center gap-1.5">
                    <span className="truncate text-sm font-bold tracking-tight">
                      <span className="text-[#1D1D1F] dark:text-white">Skip</span>
                      <span className="text-[#007AFF] dark:text-[#0A84FF]">Print</span>
                    </span>
                    <span className="rounded-full bg-[#007AFF]/12 px-1.5 py-0.5 text-[9px] font-bold text-[#007AFF] dark:bg-[#0A84FF]/15 dark:text-[#0A84FF]">
                      DEMO
                    </span>
                  </div>
                  <p className="truncate text-[11px] font-medium text-[#6E6E73] dark:text-[#8E8E93]">Counter &amp; Document OS</p>
                </div>
              )}
            </Link>
            <button
              type="button"
              onClick={() => setCollapsed((c) => !c)}
              aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
              className="flex size-8 shrink-0 items-center justify-center rounded-xl text-[#6E6E73] transition-colors hover:bg-black/5 hover:text-[#1D1D1F]"
            >
              {collapsed ? <PanelLeftOpen className="size-4" /> : <PanelLeftClose className="size-4" />}
            </button>
          </div>

          {/* 3 HIG Grouped Sections (ZERO bottom clutter!) */}
          <nav aria-label="Operator sidebar" className="flex-1 space-y-4 overflow-y-auto pr-0.5 no-scrollbar">
            {/* OPERATIONS */}
            <div>
              {!collapsed && (
                <p className="mb-1.5 px-2.5 text-[11px] font-semibold uppercase tracking-wider text-[#8E8E93]">
                  Operations
                </p>
              )}
              <div className="space-y-0.5">
                {[
                  { to: "/operator", label: "Home", icon: Home, badge: undefined },
                  { to: "/operator/jobs", label: "Print Queue", icon: Printer, badge: live },
                ].map(({ to, label, icon: Icon, badge }) => {
                  const active = isActive(pathname, to);
                  return (
                    <Link
                      key={to}
                      to={to}
                      aria-current={active ? "page" : undefined}
                      title={collapsed ? label : undefined}
                      className={cn(
                        "flex min-h-[38px] items-center gap-2.5 rounded-xl px-2.5 py-2 text-[13px] font-semibold transition-colors",
                        active
                          ? "bg-[#007AFF] text-white shadow-xs"
                          : "text-[#1D1D1F]/80 hover:bg-black/[0.04] hover:text-[#1D1D1F]",
                        collapsed && "justify-center px-0",
                      )}
                    >
                      <Icon className="size-4 shrink-0" strokeWidth={2} />
                      {!collapsed && <span className="truncate">{label}</span>}
                      {!collapsed && typeof badge === "number" && badge > 0 && (
                        <span
                          className={cn(
                            "tabular-nums ml-auto rounded-full px-2 py-0.5 text-[11px] font-bold",
                            active ? "bg-white/25 text-white" : "bg-[#007AFF]/12 text-[#007AFF]",
                          )}
                        >
                          {badge}
                        </span>
                      )}
                    </Link>
                  );
                })}
              </div>
            </div>

            {/* SHOP */}
            <div>
              {!collapsed && (
                <p className="mb-1.5 px-2.5 text-[11px] font-semibold uppercase tracking-wider text-[#8E8E93]">
                  Shop
                </p>
              )}
              <div className="space-y-0.5">
                {!collapsed ? (
                  <>
                    <ShopToolsNavDropdown
                      toolsBasePath="/operator/tools"
                      icon={Wrench}
                      label="Shop Tools"
                    />
                    <ServicesNavDropdown
                      servicesBasePath="/operator/services"
                      icon={Landmark}
                      label="Services"
                    />
                  </>
                ) : (
                  <>
                    <Link
                      to="/operator/tools"
                      title="Shop Tools"
                      className="flex min-h-[38px] items-center justify-center rounded-xl text-[#1D1D1F]/80 hover:bg-black/[0.04]"
                    >
                      <Wrench className="size-4" />
                    </Link>
                    <Link
                      to="/operator/services"
                      title="Services"
                      className="flex min-h-[38px] items-center justify-center rounded-xl text-[#1D1D1F]/80 hover:bg-black/[0.04]"
                    >
                      <Landmark className="size-4" />
                    </Link>
                  </>
                )}

                <Link
                  to="/operator/special-features"
                  aria-current={sfActive ? "page" : undefined}
                  title={collapsed ? "Special Features" : undefined}
                  className={cn(
                    "flex min-h-[38px] items-center gap-2.5 rounded-xl px-2.5 py-2 text-[13px] font-semibold transition-colors",
                    sfActive
                      ? "bg-[#007AFF] text-white shadow-xs"
                      : "text-[#1D1D1F]/80 hover:bg-black/[0.04] hover:text-[#1D1D1F]",
                    collapsed && "justify-center px-0",
                  )}
                >
                  <Sparkles
                    className={cn("size-4 shrink-0", !sfActive && "text-[#FF9500]")}
                    strokeWidth={2}
                  />
                  {!collapsed && <span className="truncate">Special Features</span>}
                </Link>

                {[
                  { to: "/operator/printers", label: "Printers", icon: Sliders },
                  { to: "/operator/inventory", label: "Inventory", icon: Package },
                ].map(({ to, label, icon: Icon }) => {
                  const active = isActive(pathname, to);
                  return (
                    <Link
                      key={to}
                      to={to}
                      aria-current={active ? "page" : undefined}
                      title={collapsed ? label : undefined}
                      className={cn(
                        "flex min-h-[38px] items-center gap-2.5 rounded-xl px-2.5 py-2 text-[13px] font-semibold transition-colors",
                        active
                          ? "bg-[#007AFF] text-white shadow-xs"
                          : "text-[#1D1D1F]/80 hover:bg-black/[0.04] hover:text-[#1D1D1F]",
                        collapsed && "justify-center px-0",
                      )}
                    >
                      <Icon className="size-4 shrink-0" strokeWidth={2} />
                      {!collapsed && <span className="truncate">{label}</span>}
                    </Link>
                  );
                })}
              </div>
            </div>

            {/* ADMIN */}
            <div>
              {!collapsed && (
                <p className="mb-1.5 px-2.5 text-[11px] font-semibold uppercase tracking-wider text-[#8E8E93]">
                  Admin
                </p>
              )}
              <div className="space-y-0.5">
                {[
                  { to: "/operator/staff", label: "Staff", icon: Users },
                  { to: "/operator/settings", label: "Settings", icon: Settings },
                  { to: "/operator/profile", label: "Profile", icon: UserRound },
                ].map(({ to, label, icon: Icon }) => {
                  const active = isActive(pathname, to);
                  return (
                    <Link
                      key={to}
                      to={to}
                      aria-current={active ? "page" : undefined}
                      title={collapsed ? label : undefined}
                      className={cn(
                        "flex min-h-[38px] items-center gap-2.5 rounded-xl px-2.5 py-2 text-[13px] font-semibold transition-colors",
                        active
                          ? "bg-[#007AFF] text-white shadow-xs"
                          : "text-[#1D1D1F]/80 hover:bg-black/[0.04] hover:text-[#1D1D1F]",
                        collapsed && "justify-center px-0",
                      )}
                    >
                      <Icon className="size-4 shrink-0" strokeWidth={2} />
                      {!collapsed && <span className="truncate">{label}</span>}
                    </Link>
                  );
                })}
              </div>
            </div>
          </nav>
        </div>
      </aside>

      <div className={cn("transition-all duration-200", collapsed ? "md:pl-[92px]" : "md:pl-[262px]")}>
        <main className="pb-[calc(96px+env(safe-area-inset-bottom))] md:pb-10">{children}</main>
      </div>

      {/* Mobile Native iOS Bottom Tab Bar: Home, Queue (badge), Printers, More */}
      <MobileBottomNav
        items={[
          { to: "/operator", label: "Home", icon: Home, exact: true },
          { to: "/operator/jobs", label: "Queue", icon: Printer, badge: live },
          { to: "/operator/printers", label: "Printers", icon: Sliders },
        ]}
        toolsTo="/operator/tools"
        servicesTo="/operator/services"
        moreTitle="Shop Admin"
        showLogout
        showDemoReset
        moreItems={[
          {
            to: "/operator/special-features",
            label: "Special Features",
            detail: "Floating Clipboard & Desktop Companion",
            icon: Sparkles,
          },
          {
            to: "/operator/inventory",
            label: "Inventory",
            detail: "Paper, toners & PVC blanks",
            icon: Package,
          },
          {
            to: "/operator/staff",
            label: "Staff",
            detail: "Permissions & employee access",
            icon: Users,
          },
          {
            to: "/operator/settings",
            label: "Settings",
            detail: "Hours, pricing & PIN",
            icon: Settings,
          },
          {
            to: "/operator/profile",
            label: "Profile",
            detail: "Account & support",
            icon: UserRound,
          },
          {
            to: "/",
            label: "Customer Public App",
            detail: "Preview customer storefront",
            icon: ArrowLeft,
          },
        ]}
      />
    </div>
  );
}

export function OperatorHeader({
  title,
  subtitle,
  action,
  showToolbar = false,
}: {
  title: string;
  subtitle?: string;
  action?: React.ReactNode;
  showToolbar?: boolean;
}) {
  const navigate = useNavigate();
  const { logout, resetDemoData } = useDemo();
  const { shopOpen, setShopOpen } = useOperator();

  return (
    <header className="flex flex-wrap items-center justify-between gap-4">
      <div>
        <h1 className="text-[28px] font-bold tracking-tight text-[#1D1D1F] md:text-[34px] md:leading-tight">
          {title}
        </h1>
        {subtitle && <p className="mt-0.5 text-sm text-[#6E6E73]">{subtitle}</p>}
      </div>

      <div className="flex flex-wrap items-center gap-2.5">
        {action}

        {showToolbar && (
          <>
            {/* Shop Open live pill with iOS Green switch */}
            <div className="flex min-h-[40px] items-center gap-2.5 rounded-full border border-[#E5E5EA] bg-white px-3.5 py-1.5 shadow-2xs">
              <span
                className={cn(
                  "size-2 rounded-full",
                  shopOpen ? "bg-[#34C759]" : "bg-[#8E8E93]",
                )}
              />
              <span className="text-xs font-semibold text-[#1D1D1F]">
                {shopOpen ? "Shop Open" : "Shop Closed"}
              </span>
              <Switch
                checked={shopOpen}
                onCheckedChange={setShopOpen}
                aria-label="Shop open"
                className="data-[state=checked]:bg-[#34C759]"
              />
            </div>

            {/* Primary #007AFF pill CTA */}
            <Link
              to="/operator/jobs"
              className="inline-flex min-h-[40px] items-center gap-1.5 rounded-full bg-[#007AFF] px-4 py-2 text-xs font-semibold text-white shadow-xs transition-colors hover:bg-[#0066D6]"
            >
              <Plus className="size-3.5" />
              Print Queue
            </Link>

            {/* Overflow ... menu with Reset and Sign out */}
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <button
                  type="button"
                  aria-label="Counter options"
                  className="flex size-10 items-center justify-center rounded-full border border-[#E5E5EA] bg-white text-[#1D1D1F] transition-colors hover:bg-[#F2F2F7]"
                >
                  <MoreHorizontal className="size-4" />
                </button>
              </DropdownMenuTrigger>
              <DropdownMenuContent
                align="end"
                className="w-44 rounded-2xl border border-[#E5E5EA] bg-white/95 p-1.5 backdrop-blur-xl"
              >
                <DropdownMenuItem
                  onClick={() => {
                    resetDemoData();
                    toast.success("Demo data reset");
                  }}
                  className="min-h-[38px] cursor-pointer rounded-xl text-xs font-semibold text-[#1D1D1F]"
                >
                  <RotateCcw className="mr-2 size-3.5 text-[#6E6E73]" />
                  Reset Demo
                </DropdownMenuItem>
                <DropdownMenuItem
                  onClick={() => {
                    logout();
                    toast.success("Signed out");
                    void navigate({ to: "/auth" });
                  }}
                  className="min-h-[38px] cursor-pointer rounded-xl text-xs font-semibold text-[#FF3B30] focus:text-[#FF3B30]"
                >
                  <LogOut className="mr-2 size-3.5" />
                  Sign out
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </>
        )}
      </div>
    </header>
  );
}
