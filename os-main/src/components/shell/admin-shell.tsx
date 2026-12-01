import { Link, useNavigate, useRouterState } from "@tanstack/react-router";
import {
  ArrowLeft,
  BarChart3,
  CreditCard,
  LayoutDashboard,
  LogOut,
  RotateCcw,
  Sparkles,
  Store,
  Landmark,
} from "lucide-react";
import { toast } from "sonner";

import { Logo } from "@/components/brand/logo";
import { MobileBottomNav } from "@/components/shell/mobile-nav";
import { ShopToolsNavDropdown } from "@/components/shell/shop-tools-nav-dropdown";
import { ServicesNavDropdown } from "@/components/shell/services-nav-dropdown";
import { Badge } from "@/components/ui/badge";
import { useDemo } from "@/demo/store";
import { cn } from "@/lib/utils";

const tabs = [
  { to: "/admin", label: "Overview", icon: LayoutDashboard, exact: true },
  { to: "/admin/shops", label: "Shops", icon: Store },
  { to: "/admin/tools", label: "Shop Tools", icon: Sparkles },
  { to: "/admin/services", label: "Services", icon: Landmark },
  { to: "/admin/subscriptions", label: "Plans", icon: CreditCard },
  { to: "/admin/analytics", label: "Analytics", icon: BarChart3 },
] as const;

function isActive(pathname: string, to: string) {
  return to === "/admin" ? pathname === "/admin" : pathname.startsWith(to);
}

export function AdminShell({ children }: { children: React.ReactNode }) {
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const navigate = useNavigate();
  const { logout, resetDemoData } = useDemo();

  return (
    <div className="min-h-screen">
      <aside className="fixed left-4 top-4 bottom-4 z-40 hidden w-[248px] flex-col md:flex">
        <div className="glass-strong flex h-full flex-col rounded-4xl p-5 shadow-float">
          <div className="mb-1 flex items-center justify-between gap-2">
            <Link to="/admin" className="block">
              <Logo />
            </Link>
            <Badge className="rounded-full bg-primary-soft px-2 py-0.5 text-[10px] font-bold text-primary border-none">
              DEMO
            </Badge>
          </div>
          <p className="mb-7 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
            Master Admin
          </p>
          <div className="flex flex-col gap-1.5">
            {tabs.map(({ to, label, icon: Icon }) => {
              if (to === "/admin/tools") {
                return (
                  <ShopToolsNavDropdown
                    key={to}
                    toolsBasePath="/admin/tools"
                    icon={Icon}
                    label={label}
                  />
                );
              }

              if (to === "/admin/services") {
                const sfActive =
                  pathname.startsWith("/admin/special-features") ||
                  pathname.startsWith("/admin/clipboard");
                return (
                  <div key={to} className="space-y-1.5">
                    <ServicesNavDropdown
                      servicesBasePath="/admin/services"
                      icon={Icon}
                      label={label}
                    />
                    <Link
                      to="/admin/special-features"
                      aria-current={sfActive ? "page" : undefined}
                      className={cn(
                        "flex items-center gap-3 rounded-3xl px-4 py-2.5 text-sm font-semibold transition-colors",
                        sfActive
                          ? "gradient-primary text-primary-foreground shadow-glow"
                          : "text-muted-foreground hover:bg-accent/60 hover:text-foreground",
                      )}
                    >
                      <Sparkles className={cn("size-4 shrink-0", !sfActive && "text-amber-500")} strokeWidth={2} />
                      Special Features
                    </Link>
                  </div>
                );
              }

              const active = isActive(pathname, to);
              return (
                <Link
                  key={to}
                  to={to}
                  aria-current={active ? "page" : undefined}
                  className={cn(
                    "flex items-center gap-3 rounded-3xl px-4 py-3 text-sm font-semibold transition-all",
                    active
                      ? "gradient-primary text-primary-foreground shadow-glow"
                      : "text-muted-foreground hover:bg-accent/60 hover:text-foreground",
                  )}
                >
                  <Icon className="size-5" strokeWidth={2} />
                  {label}
                </Link>
              );
            })}
          </div>

          <div className="mt-auto space-y-1.5">
            <button
              type="button"
              onClick={() => {
                resetDemoData();
                toast.success("Demo data reset");
              }}
              className="flex w-full items-center gap-2 rounded-3xl px-4 py-2.5 text-xs font-semibold text-muted-foreground transition-colors hover:bg-accent/60 hover:text-foreground"
            >
              <RotateCcw className="size-4" /> Reset Demo Data
            </button>
            <Link
              to="/"
              className="flex items-center gap-2 rounded-3xl px-4 py-2.5 text-xs font-semibold text-muted-foreground transition-colors hover:bg-accent/60 hover:text-foreground"
            >
              <ArrowLeft className="size-4" /> Customer App
            </Link>
            <button
              type="button"
              onClick={() => {
                logout();
                toast.success("Signed out");
                void navigate({ to: "/auth" });
              }}
              className="flex w-full items-center gap-2 rounded-3xl px-4 py-2.5 text-xs font-semibold text-destructive transition-colors hover:bg-destructive/10"
            >
              <LogOut className="size-4" /> Sign Out
            </button>
          </div>
        </div>
      </aside>

      <div className="md:pl-[268px]">
        <main className="pb-28 md:pb-10">{children}</main>
      </div>

      <MobileBottomNav
        items={[
          { to: "/admin", label: "Home", icon: LayoutDashboard, exact: true },
          { to: "/admin/shops", label: "Shops", icon: Store },
          { to: "/admin/analytics", label: "Analytics", icon: BarChart3 },
          { to: "/admin/subscriptions", label: "More", icon: CreditCard },
        ]}
        toolsTo="/admin/tools"
        toolsLabel="Tools"
        servicesTo="/admin/services"
        servicesLabel="Services Directory"
        moreTitle="Master Admin Menu"
        showLogout
        showDemoReset
        moreItems={[
          { to: "/admin/clipboard", label: "Floating Clipboard Manager", detail: "Windows Companion & device license", icon: Sparkles },
          { to: "/admin/shops", label: "Shop Management", detail: "Create, activate & suspend shops", icon: Store },
          { to: "/admin/subscriptions", label: "Subscriptions & Plans", detail: "Starter, Growth & Enterprise", icon: CreditCard },
          { to: "/admin/analytics", label: "Revenue & Analytics", detail: "Network MRR & job trends", icon: BarChart3 },
          { to: "/", label: "Customer Public App", detail: "Preview public kiosk", icon: ArrowLeft },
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
    <header className="flex flex-wrap items-end justify-between gap-3">
      <div>
        <h1 className="text-2xl font-extrabold tracking-tight md:text-3xl">{title}</h1>
        {subtitle && <p className="mt-1 text-sm text-muted-foreground">{subtitle}</p>}
      </div>
      {action}
    </header>
  );
}

export function StatCard({
  label,
  value,
  icon: Icon,
}: {
  label: string;
  value: string;
  icon: typeof LayoutDashboard;
  delay?: number;
}) {
  return (
    <div className="glass rounded-4xl p-5 shadow-soft">
      <div className="flex items-center justify-between">
        <span className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
          {label}
        </span>
        <span className="inline-flex size-9 items-center justify-center rounded-2xl bg-primary-soft text-primary">
          <Icon className="size-4" />
        </span>
      </div>
      <p className="mt-3 text-2xl font-extrabold tracking-tight">{value}</p>
    </div>
  );
}
