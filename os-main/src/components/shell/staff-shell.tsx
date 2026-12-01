import { Link, useNavigate, useRouterState } from "@tanstack/react-router";
import {
  ArrowLeft,
  Bell,
  History,
  Home,
  LogOut,
  Printer,
  Sparkles,
  Store,
  UserCheck,
  UserRound,
  Wrench,
  Landmark,
} from "lucide-react";
import { toast } from "sonner";

import { Logo } from "@/components/brand/logo";
import { MobileBottomNav } from "@/components/shell/mobile-nav";
import { ShopToolsNavDropdown } from "@/components/shell/shop-tools-nav-dropdown";
import { ServicesNavDropdown } from "@/components/shell/services-nav-dropdown";
import { Badge } from "@/components/ui/badge";
import { useAuth } from "@/lib/auth";
import { cn } from "@/lib/utils";

const tabs = [
  { to: "/staff", label: "Home", icon: Home, exact: true },
  { to: "/staff/queue", label: "Print Queue", icon: Printer, exact: false },
  { to: "/staff/tools", label: "Shop Tools", icon: Wrench, exact: false },
  { to: "/staff/services", label: "Services", icon: Landmark, exact: false },
  { to: "/staff/history", label: "Job History", icon: History, exact: false },
  { to: "/staff/profile", label: "Profile", icon: UserRound, exact: false },
] as const;

function isActive(pathname: string, to: string, exact?: boolean) {
  return exact ? pathname === to : pathname === to || pathname.startsWith(`${to}/`);
}

export function StaffShell({ children }: { children: React.ReactNode }) {
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const { demoUser, signOut } = useAuth();
  const navigate = useNavigate();

  const handleSignOut = async () => {
    await signOut();
    toast.success("Signed out");
    void navigate({ to: "/auth" });
  };

  return (
    <div className="min-h-screen">
      <aside className="fixed left-4 top-4 bottom-4 z-40 hidden w-[248px] flex-col md:flex">
        <div className="glass-strong flex h-full flex-col rounded-4xl p-5 shadow-float">
          <div className="mb-1 flex items-center justify-between gap-2">
            <Link to="/staff" className="block">
              <Logo />
            </Link>
            <Badge className="rounded-full bg-primary-soft px-2 py-0.5 text-[10px] font-bold text-primary border-none">
              DEMO
            </Badge>
          </div>
          <p className="mb-4 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
            Staff Counter
          </p>

          <div className="mb-5 rounded-3xl bg-primary-soft/60 p-3.5 space-y-1">
            <div className="flex items-center gap-2 text-xs font-bold text-foreground">
              <Store className="size-3.5 text-primary shrink-0" />
              <span className="truncate">{demoUser?.shopName || "PrintHub Central Express"}</span>
            </div>
            <div className="flex items-center gap-1.5 text-[11px] text-muted-foreground">
              <UserCheck className="size-3 text-success shrink-0" />
              <span className="truncate">{demoUser?.name || "Staff Member"}</span>
            </div>
          </div>

          <div className="flex flex-col gap-1.5">
            {tabs.map(({ to, label, icon: Icon, exact }) => {
              if (to === "/staff/tools") {
                return (
                  <ShopToolsNavDropdown
                    key={to}
                    toolsBasePath="/staff/tools"
                    icon={Icon}
                    label={label}
                  />
                );
              }

              if (to === "/staff/services") {
                const sfActive =
                  pathname.startsWith("/staff/special-features") ||
                  pathname.startsWith("/staff/clipboard");
                return (
                  <div key={to} className="space-y-1.5">
                    <ServicesNavDropdown
                      servicesBasePath="/staff/services"
                      icon={Icon}
                      label={label}
                    />
                    <Link
                      to="/staff/special-features"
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

              const active = isActive(pathname, to, exact);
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
                  )
                  }
                >
                  <Icon className="size-5" strokeWidth={2} />
                  {label}
                </Link>
              );
            })}
          </div>

          <div className="mt-auto space-y-1.5 border-t border-border/60 pt-3">
            <Link
              to="/"
              className="flex items-center gap-2 rounded-3xl px-4 py-2.5 text-xs font-semibold text-muted-foreground transition-colors hover:bg-accent/60 hover:text-foreground"
            >
              <ArrowLeft className="size-4" /> Customer App
            </Link>
            <button
              type="button"
              onClick={handleSignOut}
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
          { to: "/staff", label: "Home", icon: Home, exact: true },
          { to: "/staff/queue", label: "Queue", icon: Printer },
          { to: "/staff/history", label: "History", icon: History },
          { to: "/staff/profile", label: "More", icon: UserRound },
        ]}
        toolsTo="/staff/tools"
        toolsLabel="Tools"
        servicesTo="/staff/services"
        servicesLabel="Services Directory"
        moreTitle="Staff Menu"
        showLogout
        moreItems={[
          { to: "/staff/clipboard", label: "Floating Clipboard Manager", detail: "Windows Companion & device license", icon: Sparkles },
          { to: "/staff/profile", label: "My Profile & Permissions", detail: "View granted shop tools", icon: UserRound },
          { to: "/staff", label: "Notifications", detail: "New counter job alerts", icon: Bell },
          { to: "/", label: "Customer Public App", detail: "Preview public kiosk", icon: ArrowLeft },
        ]}
      />
    </div>
  );
}
