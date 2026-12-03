import { Link, useNavigate, useRouterState } from "@tanstack/react-router";
import {
  ArrowLeft,
  BarChart3,
  CreditCard,
  Landmark,
  LayoutDashboard,
  LogOut,
  RotateCcw,
  Sparkles,
  Store,
  type LucideIcon,
} from "lucide-react";
import { toast } from "sonner";

import { AppleMetricTile } from "@/components/apple-ui";
import { Logo } from "@/components/brand/logo";
import { MobileBottomNav } from "@/components/shell/mobile-nav";
import { ServicesNavDropdown } from "@/components/shell/services-nav-dropdown";
import { ShopToolsNavDropdown } from "@/components/shell/shop-tools-nav-dropdown";
import { useDemo } from "@/demo/store";
import { cn } from "@/lib/utils";

const primaryTabs = [
  { to: "/admin", label: "Overview", icon: LayoutDashboard, exact: true },
  { to: "/admin/shops", label: "Shops", icon: Store },
  { to: "/admin/subscriptions", label: "Plans", icon: CreditCard },
  { to: "/admin/analytics", label: "Analytics", icon: BarChart3 },
] as const;

function isActive(pathname: string, to: string, exact?: boolean) {
  return exact ? pathname === to : pathname.startsWith(to);
}

export function AdminShell({ children }: { children: React.ReactNode }) {
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const navigate = useNavigate();
  const { logout, resetDemoData } = useDemo();

  const sfActive =
    pathname.startsWith("/admin/special-features") ||
    pathname.startsWith("/admin/clipboard");

  return (
    <div className="min-h-screen bg-[#F5F5F7] text-[#1D1D1F] dark:bg-black dark:text-[#F5F5F7]">
      {/* Desktop Left Frosted Sidebar */}
      <aside className="fixed inset-y-0 left-0 z-40 hidden w-[248px] flex-col border-r border-[#E5E5EA]/80 bg-[#FBFBFD]/85 backdrop-blur-2xl md:flex">
        <div className="flex h-full flex-col px-4 py-5">
          <div className="mb-5 flex items-center justify-between gap-2 px-2">
            <Link to="/admin" className="block">
              <Logo />
            </Link>
            <span className="rounded-full bg-[#007AFF]/10 px-2 py-0.5 text-[10px] font-semibold tracking-wide text-[#007AFF]">
              ADMIN
            </span>
          </div>

          <div className="flex-1 space-y-5 overflow-y-auto pr-1">
            <div>
              <p className="mb-1.5 px-3 text-[11px] font-semibold tracking-[0.06em] text-[#8E8E93] uppercase">
                Platform
              </p>
              <div className="space-y-0.5">
                {primaryTabs.map(({ to, label, icon: Icon, exact }) => {
                  const active = isActive(pathname, to, exact);
                  return (
                    <Link
                      key={to}
                      to={to}
                      aria-current={active ? "page" : undefined}
                      className={cn(
                        "flex items-center gap-2.5 rounded-xl px-3 py-2 text-[13px] font-medium transition-colors",
                        active
                          ? "bg-[#007AFF]/10 font-semibold text-[#007AFF]"
                          : "text-[#1D1D1F]/80 hover:bg-black/[0.04] hover:text-[#1D1D1F]",
                      )}
                    >
                      <Icon
                        className={cn(
                          "size-4 shrink-0",
                          active ? "text-[#007AFF]" : "text-[#6E6E73]",
                        )}
                        strokeWidth={1.75}
                      />
                      {label}
                    </Link>
                  );
                })}
              </div>
            </div>

            <div>
              <p className="mb-1.5 px-3 text-[11px] font-semibold tracking-[0.06em] text-[#8E8E93] uppercase">
                Suites & Modules
              </p>
              <div className="space-y-0.5">
                <ShopToolsNavDropdown
                  toolsBasePath="/admin/tools"
                  icon={Sparkles}
                  label="Shop Tools"
                />
                <ServicesNavDropdown
                  servicesBasePath="/admin/services"
                  icon={Landmark}
                  label="Services"
                />
                <Link
                  to="/admin/special-features"
                  aria-current={sfActive ? "page" : undefined}
                  className={cn(
                    "flex items-center gap-2.5 rounded-xl px-3 py-2 text-[13px] font-medium transition-colors",
                    sfActive
                      ? "bg-[#007AFF]/10 font-semibold text-[#007AFF]"
                      : "text-[#1D1D1F]/80 hover:bg-black/[0.04] hover:text-[#1D1D1F]",
                  )}
                >
                  <Sparkles
                    className={cn(
                      "size-4 shrink-0",
                      sfActive ? "text-[#007AFF]" : "text-[#FF9500]",
                    )}
                    strokeWidth={1.75}
                  />
                  Special Features
                </Link>
              </div>
            </div>
          </div>

          <div className="mt-4 space-y-1 border-t border-[#E5E5EA]/80 pt-3">
            <button
              type="button"
              onClick={() => {
                resetDemoData();
                toast.success("Demo data reset");
              }}
              className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-[12px] font-medium text-[#6E6E73] transition-colors hover:bg-black/[0.04] hover:text-[#1D1D1F]"
            >
              <RotateCcw className="size-3.5" strokeWidth={1.75} /> Reset Demo Data
            </button>
            <Link
              to="/"
              className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-[12px] font-medium text-[#6E6E73] transition-colors hover:bg-black/[0.04] hover:text-[#1D1D1F]"
            >
              <ArrowLeft className="size-3.5" strokeWidth={1.75} /> Customer App
            </Link>
            <button
              type="button"
              onClick={() => {
                logout();
                toast.success("Signed out");
                void navigate({ to: "/auth" });
              }}
              className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-[12px] font-medium text-[#FF3B30] transition-colors hover:bg-[#FF3B30]/10"
            >
              <LogOut className="size-3.5" strokeWidth={1.75} /> Sign Out
            </button>
          </div>
        </div>
      </aside>

      {/* Mobile Top Header */}
      <header className="sticky top-0 z-30 flex items-center justify-between border-b border-[#E5E5EA]/80 bg-[#FBFBFD]/85 px-4 py-3 backdrop-blur-xl md:hidden">
        <Link to="/admin" className="flex items-center gap-2">
          <Logo />
        </Link>
        <span className="rounded-full bg-[#007AFF]/10 px-2.5 py-1 text-[11px] font-semibold text-[#007AFF]">
          Master Admin
        </span>
      </header>

      <div className="md:pl-[248px]">
        <main className="pb-[calc(96px+env(safe-area-inset-bottom))] md:pb-10">
          {children}
        </main>
      </div>

      <MobileBottomNav
        items={[
          { to: "/admin", label: "Home", icon: LayoutDashboard, exact: true },
          { to: "/admin/shops", label: "Shops", icon: Store },
          { to: "/admin/analytics", label: "Analytics", icon: BarChart3 },
        ]}
        toolsTo="/admin/tools"
        toolsLabel="Tools"
        servicesTo="/admin/services"
        servicesLabel="Services Directory"
        moreTitle="Master Admin Menu"
        showLogout
        showDemoReset
        moreItems={[
          {
            to: "/admin/clipboard",
            label: "Floating Clipboard Manager",
            detail: "Windows Companion & device license",
            icon: Sparkles,
          },
          {
            to: "/admin/shops",
            label: "Shop Management",
            detail: "Create, activate & suspend shops",
            icon: Store,
          },
          {
            to: "/admin/subscriptions",
            label: "Subscriptions & Plans",
            detail: "Starter, Growth & Enterprise",
            icon: CreditCard,
          },
          {
            to: "/admin/analytics",
            label: "Revenue & Analytics",
            detail: "Network MRR & job trends",
            icon: BarChart3,
          },
          {
            to: "/",
            label: "Customer Public App",
            detail: "Preview public kiosk",
            icon: ArrowLeft,
          },
        ]}
      />
    </div>
  );
}

export function AdminHeader({
  title,
  subtitle,
  action,
}: {
  title: string;
  subtitle?: string;
  action?: React.ReactNode;
}) {
  return (
    <header className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
      <div>
        <h1 className="text-[28px] leading-tight font-bold tracking-tight text-[#1D1D1F] md:text-[32px]">
          {title}
        </h1>
        {subtitle && (
          <p className="mt-1 text-sm text-[#6E6E73]">{subtitle}</p>
        )}
      </div>
      {action ? <div className="flex flex-wrap items-center gap-2">{action}</div> : null}
    </header>
  );
}

export function StatCard({
  label,
  value,
  icon,
}: {
  label: string;
  value: string;
  icon: LucideIcon;
  delay?: number;
}) {
  return <AppleMetricTile label={label} value={value} icon={icon} />;
}
