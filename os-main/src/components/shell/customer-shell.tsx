import { Link, useRouterState } from "@tanstack/react-router";
import {
  ClipboardList,
  FileText,
  Globe,
  Headphones,
  Home,
  Info,
  LogIn,
  Phone,
  Printer,
  ShieldCheck,
  Sparkles,
  User,
} from "lucide-react";

import { Logo, LogoMark } from "@/components/brand/logo";
import { MobileBottomNav } from "@/components/shell/mobile-nav";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

const desktopTabs = [
  { to: "/", label: "Home", icon: Home, exact: true },
  { to: "/print", label: "Print", icon: Printer, exact: false },
  { to: "/profile", label: "Profile", icon: User, exact: false },
] as const;

function useActivePath() {
  return useRouterState({ select: (s) => s.location.pathname });
}

export function CustomerBottomNav() {
  return (
    <MobileBottomNav
      items={[
        { to: "/", label: "Home", icon: Home, exact: true },
        { to: "/#support", label: "Support", icon: Headphones },
        { to: "/profile", label: "Profile", icon: User },
        { to: "/profile", label: "More", icon: User },
      ]}
      centerAction={{
        to: "/print",
        label: "Print",
        icon: Printer,
      }}
      moreTitle="Customer Menu"
      showDemoReset
      moreItems={[
        { to: "/profile", label: "Guest Profile", detail: "Preferences & order summary", icon: User },
        { to: "/#support", label: "Support", detail: "Call or email our team", icon: Headphones },
        { to: "/profile", label: "Language", detail: "English (India)", icon: Globe },
        { to: "/profile", label: "Terms of Service", icon: FileText },
        { to: "/profile", label: "Privacy Policy", icon: ShieldCheck },
        { to: "/profile", label: "About Shop OS", detail: "Built by Ibrahim Labs", icon: Info },
        { to: "/#support", label: "Contact", detail: "+91 90000 00000", icon: Phone },
        { to: "/auth", label: "Shop & Staff Sign In", detail: "Operator, Staff & Admin portal", icon: LogIn },
      ]}
    />
  );
}

export function CustomerSideNav() {
  const pathname = useActivePath();

  return (
    <aside className="fixed left-4 top-4 bottom-4 z-40 hidden w-[248px] flex-col md:flex xl:w-[268px]">
      <div className="glass-strong flex h-full flex-col rounded-4xl p-5 shadow-float">
        <div className="mb-7 flex items-center justify-between gap-2">
          <Link to="/" className="block">
            <Logo />
          </Link>
          <Badge className="rounded-full bg-primary-soft px-2 py-0.5 text-[10px] font-bold text-primary border-none">
            DEMO
          </Badge>
        </div>

        <div className="flex flex-col gap-1.5">
          {desktopTabs.map(({ to, label, icon: Icon, exact }) => {
            const active = exact ? pathname === to : pathname.startsWith(to);
            return (
              <Link
                key={to}
                to={to}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "group relative flex items-center gap-3 rounded-3xl px-4 py-3 text-sm font-semibold transition-all",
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

        <div className="mt-auto space-y-2">
          <Link
            to="/auth"
            className="flex items-center gap-2.5 rounded-3xl border border-border/80 bg-card px-4 py-3 text-xs font-bold text-foreground shadow-soft transition-colors hover:bg-accent/50"
          >
            <LogIn className="size-4 text-primary" />
            Staff / Admin Sign In
          </Link>
          <div className="rounded-3xl bg-primary-soft/60 p-4">
            <LogoMark className="size-9" />
            <p className="mt-3 text-sm font-bold leading-snug">Smart Print. Simple Workflow.</p>
            <p className="mt-1 text-xs text-muted-foreground">Built by Ibrahim Labs</p>
          </div>
        </div>
      </div>
    </aside>
  );
}

export function CustomerShell({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen">
      <CustomerSideNav />
      <div className="md:pl-[268px] xl:pl-[288px]">
        <main className="pb-28 md:pb-10">{children}</main>
      </div>
      <CustomerBottomNav />
    </div>
  );
}
