import { Link, useNavigate, useRouterState } from "@tanstack/react-router";
import {
  ArrowLeft,
  Home,
  LogOut,
  Package,
  Printer,
  RotateCcw,
  Settings,
  Sliders,
  Sparkles,
  UserRound,
  Users,
  Wrench,
  Landmark,
} from "lucide-react";
import { toast } from "sonner";

import { Logo } from "@/components/brand/logo";
import { MobileBottomNav } from "@/components/shell/mobile-nav";
import { ShopToolsNavDropdown } from "@/components/shell/shop-tools-nav-dropdown";
import { ServicesNavDropdown } from "@/components/shell/services-nav-dropdown";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import { useDemo } from "@/demo/store";
import { useOperator } from "@/lib/operator/store";
import { cn } from "@/lib/utils";

const tabs = [
  { to: "/operator", label: "Home", icon: Home },
  { to: "/operator/jobs", label: "Print Queue", icon: Printer },
  { to: "/operator/tools", label: "Shop Tools", icon: Wrench },
  { to: "/operator/services", label: "Services", icon: Landmark },
  { to: "/operator/printers", label: "Printers", icon: Sliders },
  { to: "/operator/inventory", label: "Inventory", icon: Package },
  { to: "/operator/staff", label: "Staff", icon: Users },
  { to: "/operator/settings", label: "Settings", icon: Settings },
  { to: "/operator/profile", label: "Profile", icon: UserRound },
] as const;

function isActive(pathname: string, to: string) {
  return to === "/operator" ? pathname === "/operator" : pathname.startsWith(to);
}

export function OperatorShell({ children }: { children: React.ReactNode }) {
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const navigate = useNavigate();
  const { logout, resetDemoData } = useDemo();
  const { shopOpen, setShopOpen, jobs } = useOperator();
  const live = jobs.filter((j) => j.status !== "completed").length;

  return (
    <div className="min-h-screen">
      <aside className="fixed left-4 top-4 bottom-4 z-40 hidden w-[248px] flex-col md:flex">
        <div className="glass-strong flex h-full flex-col rounded-4xl p-5 shadow-float">
          <div className="mb-1 flex items-center justify-between gap-2">
            <Link to="/operator" className="block">
              <Logo />
            </Link>
            <Badge className="rounded-full bg-primary-soft px-2 py-0.5 text-[10px] font-bold text-primary border-none">
              DEMO
            </Badge>
          </div>
          <p className="mb-5 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
            Shop Admin
          </p>
          <div className="flex flex-1 flex-col gap-1 overflow-y-auto pr-1">
            {tabs.map(({ to, label, icon: Icon }) => {
              if (to === "/operator/tools") {
                return (
                  <ShopToolsNavDropdown
                    key={to}
                    toolsBasePath="/operator/tools"
                    icon={Icon}
                    label={label}
                  />
                );
              }

              if (to === "/operator/services") {
                const sfActive =
                  pathname.startsWith("/operator/special-features") ||
                  pathname.startsWith("/operator/clipboard");
                return (
                  <div key={to} className="space-y-1">
                    <ServicesNavDropdown
                      servicesBasePath="/operator/services"
                      icon={Icon}
                      label={label}
                    />
                    <Link
                      to="/operator/special-features"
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
                    "flex items-center gap-3 rounded-3xl px-4 py-2.5 text-sm font-semibold transition-all",
                    active
                      ? "gradient-primary text-primary-foreground shadow-glow"
                      : "text-muted-foreground hover:bg-accent/60 hover:text-foreground",
                  )}
                >
                  <Icon className="size-4 shrink-0" strokeWidth={2} />
                  {label}
                  {to === "/operator/jobs" && live > 0 && (
                    <span
                      className={cn(
                        "ml-auto rounded-full px-2 py-0.5 text-[11px] font-bold",
                        active ? "bg-primary-foreground/20" : "bg-primary-soft text-primary",
                      )}
                    >
                      {live}
                    </span>
                  )}
                </Link>
              );
            })}
          </div>

          <div className="mt-3 space-y-2 border-t border-border/60 pt-3">
            <div className="flex items-center justify-between rounded-2xl bg-primary-soft/60 px-3.5 py-2.5">
              <div>
                <p className="text-xs font-bold">{shopOpen ? "Shop open" : "Shop closed"}</p>
                <p className="text-[11px] text-muted-foreground">Counter status</p>
              </div>
              <Switch checked={shopOpen} onCheckedChange={setShopOpen} aria-label="Shop open" />
            </div>
            <div className="flex items-center justify-between gap-1">
              <button
                type="button"
                onClick={() => {
                  resetDemoData();
                  toast.success("Demo data reset");
                }}
                className="flex flex-1 items-center justify-center gap-1.5 rounded-2xl px-2 py-2 text-xs font-semibold text-muted-foreground hover:bg-accent/60 hover:text-foreground"
              >
                <RotateCcw className="size-3.5" /> Reset
              </button>
              <button
                type="button"
                onClick={() => {
                  logout();
                  toast.success("Signed out");
                  void navigate({ to: "/auth" });
                }}
                className="flex flex-1 items-center justify-center gap-1.5 rounded-2xl px-2 py-2 text-xs font-semibold text-destructive hover:bg-destructive/10"
              >
                <LogOut className="size-3.5" /> Sign out
              </button>
            </div>
          </div>
        </div>
      </aside>

      <div className="md:pl-[268px]">
        <main className="pb-28 md:pb-10">{children}</main>
      </div>

      <MobileBottomNav
        items={[
          { to: "/operator", label: "Home", icon: Home, exact: true },
          { to: "/operator/jobs", label: "Queue", icon: Printer },
          { to: "/operator/staff", label: "Staff", icon: Users },
          { to: "/operator/settings", label: "More", icon: Settings },
        ]}
        toolsTo="/operator/tools"
        toolsLabel="Tools"
        servicesTo="/operator/services"
        servicesLabel="Services Directory"
        moreTitle="Shop Admin Menu"
        showLogout
        showDemoReset
        moreItems={[
          { to: "/operator/clipboard", label: "Floating Clipboard Manager", detail: "Windows Companion & device license", icon: Sparkles },
          { to: "/operator/printers", label: "Printers (Simulated)", detail: "Queue & supply indicators", icon: Sliders },
          { to: "/operator/inventory", label: "Inventory & Supplies", detail: "Paper, toners & PVC blanks", icon: Package },
          { to: "/operator/staff", label: "Staff Management", detail: "Permissions & employee access", icon: Users },
          { to: "/operator/settings", label: "Shop Settings", detail: "Hours, pricing & PIN", icon: Settings },
          { to: "/operator/profile", label: "Shop Profile", detail: "Account & support", icon: UserRound },
          { to: "/", label: "Customer Public App", detail: "Preview customer kiosk", icon: ArrowLeft },
        ]}
      />
    </div>
  );
}

export function OperatorHeader({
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
