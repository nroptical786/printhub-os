import { Link, useNavigate, useRouterState } from "@tanstack/react-router";
import {
  ArrowLeft,
  Bell,
  History,
  Home,
  Landmark,
  LogOut,
  Printer,
  Sparkles,
  Store,
  UserCheck,
  UserRound,
  Wrench,
} from "lucide-react";
import { toast } from "sonner";

import { Logo } from "@/components/brand/logo";
import { MobileBottomNav } from "@/components/shell/mobile-nav";
import { ServicesNavDropdown } from "@/components/shell/services-nav-dropdown";
import { ShopToolsNavDropdown } from "@/components/shell/shop-tools-nav-dropdown";
import { useAuth } from "@/lib/auth";
import { cn } from "@/lib/utils";

const primaryTabs = [
  { to: "/staff", label: "Home", icon: Home, exact: true },
  { to: "/staff/queue", label: "Print Queue", icon: Printer, exact: false },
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

  const sfActive =
    pathname.startsWith("/staff/special-features") ||
    pathname.startsWith("/staff/clipboard");

  return (
    <div className="min-h-screen bg-[#F5F5F7] text-[#1D1D1F] dark:bg-black dark:text-[#F5F5F7]">
      {/* Desktop Left Frosted Sidebar */}
      <aside className="fixed inset-y-0 left-0 z-40 hidden w-[248px] flex-col border-r border-[#E5E5EA]/80 bg-[#FBFBFD]/85 backdrop-blur-2xl md:flex">
        <div className="flex h-full flex-col px-4 py-5">
          <div className="mb-4 flex items-center justify-between gap-2 px-2">
            <Link to="/staff" className="block">
              <Logo />
            </Link>
            <span className="rounded-full bg-[#34C759]/12 px-2 py-0.5 text-[10px] font-semibold tracking-wide text-[#248A3D]">
              STAFF
            </span>
          </div>

          <div className="mb-5 rounded-2xl border border-[#E5E5EA] bg-white/80 p-3 space-y-1">
            <div className="flex items-center gap-2 text-xs font-semibold text-[#1D1D1F]">
              <Store className="size-3.5 shrink-0 text-[#007AFF]" strokeWidth={1.75} />
              <span className="truncate">
                {demoUser?.shopName || "PrintHub Central Express"}
              </span>
            </div>
            <div className="flex items-center gap-1.5 text-[11px] text-[#6E6E73]">
              <UserCheck className="size-3 shrink-0 text-[#34C759]" strokeWidth={1.75} />
              <span className="truncate">{demoUser?.name || "Staff Member"}</span>
            </div>
          </div>

          <div className="flex-1 space-y-5 overflow-y-auto pr-1">
            <div>
              <p className="mb-1.5 px-3 text-[11px] font-semibold tracking-[0.06em] text-[#8E8E93] uppercase">
                Counter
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
                  toolsBasePath="/staff/tools"
                  icon={Wrench}
                  label="Shop Tools"
                />
                <ServicesNavDropdown
                  servicesBasePath="/staff/services"
                  icon={Landmark}
                  label="Services"
                />
                <Link
                  to="/staff/special-features"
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
            <Link
              to="/"
              className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-[12px] font-medium text-[#6E6E73] transition-colors hover:bg-black/[0.04] hover:text-[#1D1D1F]"
            >
              <ArrowLeft className="size-3.5" strokeWidth={1.75} /> Customer App
            </Link>
            <button
              type="button"
              onClick={handleSignOut}
              className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-[12px] font-medium text-[#FF3B30] transition-colors hover:bg-[#FF3B30]/10"
            >
              <LogOut className="size-3.5" strokeWidth={1.75} /> Sign Out
            </button>
          </div>
        </div>
      </aside>

      {/* Mobile Top Header */}
      <header className="sticky top-0 z-30 flex items-center justify-between border-b border-[#E5E5EA]/80 bg-[#FBFBFD]/85 px-4 py-3 backdrop-blur-xl md:hidden">
        <Link to="/staff" className="flex items-center gap-2">
          <Logo />
        </Link>
        <span className="max-w-[160px] truncate rounded-full bg-[#34C759]/12 px-2.5 py-1 text-[11px] font-semibold text-[#248A3D]">
          {demoUser?.name || "Staff Counter"}
        </span>
      </header>

      <div className="md:pl-[248px]">
        <main className="pb-[calc(96px+env(safe-area-inset-bottom))] md:pb-10">
          {children}
        </main>
      </div>

      <MobileBottomNav
        items={[
          { to: "/staff", label: "Home", icon: Home, exact: true },
          { to: "/staff/queue", label: "Queue", icon: Printer },
          { to: "/staff/history", label: "History", icon: History },
        ]}
        toolsTo="/staff/tools"
        toolsLabel="Tools"
        servicesTo="/staff/services"
        servicesLabel="Services Directory"
        moreTitle="Staff Menu"
        showLogout
        moreItems={[
          {
            to: "/staff/clipboard",
            label: "Floating Clipboard Manager",
            detail: "Windows Companion & device license",
            icon: Sparkles,
          },
          {
            to: "/staff/profile",
            label: "My Profile & Permissions",
            detail: "View granted shop tools",
            icon: UserRound,
          },
          {
            to: "/staff",
            label: "Notifications",
            detail: "New counter job alerts",
            icon: Bell,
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
