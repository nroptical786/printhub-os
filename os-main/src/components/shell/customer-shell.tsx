import { Link, useRouterState } from "@tanstack/react-router";
import { Home, LogIn, Printer, User } from "lucide-react";

import { LogoMark } from "@/components/brand/logo";
import { MobileBottomNav } from "@/components/shell/mobile-nav";
import { cn } from "@/lib/utils";

const customerTabs = [
  { to: "/", label: "Home", icon: Home, exact: true },
  { to: "/print", label: "Print", icon: Printer, exact: false },
  { to: "/profile", label: "Profile", icon: User, exact: false },
] as const;

function useActivePath() {
  return useRouterState({ select: (s) => s.location.pathname });
}

export function CustomerTopBar() {
  const pathname = useActivePath();

  return (
    <header className="sticky top-0 z-40 w-full px-4 pt-3 md:px-6 md:pt-4">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 rounded-full liquid-glass-bar px-3 py-2 md:px-4">
        {/* Left: Brand + DEMO badge */}
        <Link to="/" className="flex min-h-[40px] items-center gap-2.5 pl-1">
          <LogoMark className="size-8 rounded-xl shadow-xs" />
          <div className="leading-tight">
            <div className="flex items-center gap-1.5">
              <span className="text-sm font-bold tracking-tight">
                <span className="text-[#1D1D1F] dark:text-white">Skip</span>
                <span className="text-[#007AFF] dark:text-[#0A84FF]">Print</span>
              </span>
              <span className="rounded-full bg-[#007AFF]/10 px-2 py-0.5 text-[10px] font-bold tracking-wide text-[#007AFF] dark:bg-[#0A84FF]/15 dark:text-[#0A84FF]">
                DEMO
              </span>
            </div>
            <p className="text-[11px] font-medium text-[#6E6E73] dark:text-[#8E8E93]">Counter &amp; Document OS</p>
          </div>
        </Link>

        {/* Center (Desktop >=768px): Liquid Glass Segmented Pill */}
        <nav
          aria-label="Customer navigation"
          className="hidden items-center gap-1 rounded-full bg-[#1D1D1F]/[0.05] p-1 md:flex"
        >
          {customerTabs.map(({ to, label, icon: Icon, exact }) => {
            const active = exact ? pathname === to : pathname.startsWith(to);
            return (
              <Link
                key={to}
                to={to}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "flex min-h-[36px] items-center gap-2 rounded-full px-4 py-1.5 text-xs font-semibold transition-all duration-200",
                  active
                    ? "bg-white text-[#1D1D1F] shadow-xs"
                    : "text-[#6E6E73] hover:text-[#1D1D1F]",
                )}
              >
                <Icon
                  className={cn("size-3.5", active ? "text-[#007AFF]" : "text-current")}
                  strokeWidth={2.2}
                />
                {label}
              </Link>
            );
          })}
        </nav>

        {/* Right: Subtle Glass Sign-In Pill */}
        <Link
          to="/auth"
          className="flex min-h-[40px] items-center gap-1.5 rounded-full border border-[#E5E5EA] bg-white/80 px-3.5 py-1.5 text-xs font-semibold text-[#1D1D1F] transition-colors hover:bg-white md:px-4"
        >
          <LogIn className="size-3.5 text-[#007AFF]" />
          <span className="hidden sm:inline">Staff / Admin Sign In</span>
          <span className="sm:hidden">Admin</span>
        </Link>
      </div>
    </header>
  );
}

export function CustomerBottomNav() {
  return (
    <MobileBottomNav
      items={customerTabs.map((t) => ({ ...t }))}
      showMore={false}
    />
  );
}

export function CustomerShell({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen bg-[#F5F5F7] text-[#1D1D1F] dark:bg-black dark:text-[#F5F5F7]">
      <CustomerTopBar />
      <main className="pb-[calc(96px+env(safe-area-inset-bottom))] md:pb-12">{children}</main>
      <CustomerBottomNav />
    </div>
  );
}
