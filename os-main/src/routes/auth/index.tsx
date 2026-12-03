import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import {
  ArrowRight,
  CheckCircle2,
  Eye,
  EyeOff,
  Loader2,
  Lock,
  Mail,
  Printer,
  ShieldCheck,
  Store,
  UserCheck,
} from "lucide-react";
import { toast } from "sonner";

import { Logo } from "@/components/brand/logo";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { DEMO_ACCOUNTS } from "@/demo/seed";
import { useAuth } from "@/lib/auth";

export const Route = createFileRoute("/auth/")({
  head: () => ({
    meta: [
      { title: "Sign In — SkipPrint Demo" },
      {
        name: "description",
        content:
          "Unified SkipPrint sign-in portal for Master Admin, Shop Admin, and Staff demo accounts.",
      },
    ],
  }),
  component: UnifiedAuthPage,
});

const ROLE_REDIRECT: Record<"admin" | "operator" | "staff", string> = {
  admin: "/admin",
  operator: "/operator",
  staff: "/staff",
};

const DEMO_CARDS = [
  {
    key: "admin" as const,
    title: "Master Admin",
    subtitle: "Platform-wide shops, plans, analytics & tools",
    icon: ShieldCheck,
    account: DEMO_ACCOUNTS.admin,
  },
  {
    key: "operator" as const,
    title: "Shop Admin",
    subtitle: "Print queue, printers, staff permissions & inventory",
    icon: Store,
    account: DEMO_ACCOUNTS.operator,
  },
  {
    key: "staff" as const,
    title: "Staff",
    subtitle: "Counter queue processing & authorized tools",
    icon: UserCheck,
    account: DEMO_ACCOUNTS.staff,
  },
];

function UnifiedAuthPage() {
  const { signInWithEmail, signInAsDemo, user, roles, signOut } = useAuth();
  const navigate = useNavigate();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const handleUseDemo = async (roleKey: "admin" | "operator" | "staff") => {
    const acct = DEMO_ACCOUNTS[roleKey];
    setEmail(acct.email);
    setPassword(acct.password);
    setErrorMsg(null);
    setSubmitting(true);
    await new Promise((r) => setTimeout(r, 220));
    await signInAsDemo(roleKey);
    toast.success(`Signed in as ${acct.name}`);
    setSubmitting(false);
    void navigate({ to: ROLE_REDIRECT[roleKey] });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    const cleanEmail = email.trim();
    if (!cleanEmail) {
      setErrorMsg("Email address is required.");
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
      setErrorMsg("Please enter a valid email address.");
      return;
    }
    if (!password) {
      setErrorMsg("Password is required.");
      return;
    }

    setSubmitting(true);
    await new Promise((r) => setTimeout(r, 220));
    const res = await signInWithEmail(cleanEmail, password);
    setSubmitting(false);

    if (!res.ok) {
      setErrorMsg(res.error);
      toast.error(res.error);
      return;
    }

    toast.success(`Welcome back, ${res.account.name}`);
    void navigate({ to: ROLE_REDIRECT[res.account.role] });
  };

  const currentRole = roles[0] as "admin" | "operator" | "staff" | undefined;

  return (
    <div className="min-h-screen bg-[#F5F5F7] text-[#1D1D1F] dark:bg-black dark:text-[#F5F5F7] px-4 py-6 md:px-8 md:py-10">
      <div className="mx-auto max-w-5xl space-y-6">
        {/* Apple Liquid Glass Top Bar */}
        <header className="liquid-glass-bar flex flex-wrap items-center justify-between gap-3 rounded-[22px] px-4 py-3 md:px-5">
          <div className="flex items-center gap-3">
            <Link to="/" aria-label="SkipPrint Home">
              <Logo subtitle="Staff & Admin" />
            </Link>
            <span className="rounded-full bg-[#007AFF]/10 px-2.5 py-0.5 text-[11px] font-semibold text-[#007AFF]">
              Demo Portal
            </span>
          </div>
          <div className="flex items-center gap-2">
            <Button asChild variant="ghost" size="sm" className="min-h-[40px] rounded-full text-xs font-medium text-[#1D1D1F] hover:bg-black/[0.04]">
              <Link to="/">Customer Home</Link>
            </Button>
            <Button asChild size="sm" className="min-h-[40px] rounded-full bg-[#007AFF] px-4 text-xs font-semibold text-white hover:bg-[#0066CC] gap-1.5">
              <Link to="/print">
                <Printer className="size-3.5" strokeWidth={1.75} /> Guest Print
              </Link>
            </Button>
          </div>
        </header>

        {/* Active session banner if already logged in */}
        {user && currentRole && ROLE_REDIRECT[currentRole] && (
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-[20px] border border-[#007AFF]/20 bg-[#007AFF]/[0.06] px-5 py-4">
            <div className="flex items-center gap-3">
              <CheckCircle2 className="size-5 text-[#007AFF] shrink-0" strokeWidth={1.75} />
              <div>
                <p className="text-sm font-semibold text-[#1D1D1F]">
                  Signed in as {user.email} ({currentRole})
                </p>
                <p className="text-xs text-[#6E6E73]">
                  Jump directly to your dashboard or switch to another demo account below.
                </p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <Button asChild size="sm" className="min-h-[40px] rounded-full bg-[#007AFF] px-4 text-xs font-semibold text-white hover:bg-[#0066CC]">
                <Link to={ROLE_REDIRECT[currentRole]}>Open Dashboard</Link>
              </Button>
              <Button
                variant="outline"
                size="sm"
                className="min-h-[40px] rounded-full border-[#E5E5EA] bg-white text-xs font-semibold text-[#1D1D1F]"
                onClick={async () => {
                  await signOut();
                  toast.success("Signed out");
                }}
              >
                Sign out
              </Button>
            </div>
          </div>
        )}

        <div className="grid gap-6 lg:grid-cols-[1fr_1.15fr] lg:items-start">
          {/* Left: Apple ID-style Unified Sign-In Card */}
          <section className="rounded-[24px] border border-[#E5E5EA] bg-white p-6 shadow-[0_4px_24px_rgba(0,0,0,0.04)] md:p-8">
            <p className="text-[11px] font-semibold uppercase tracking-[0.06em] text-[#007AFF]">
              SkipPrint Account
            </p>
            <h1 className="mt-1.5 text-[26px] leading-tight font-bold tracking-tight text-[#1D1D1F]">
              Sign in to SkipPrint
            </h1>
            <p className="mt-1 text-sm text-[#6E6E73]">
              One sign-in portal for Master Admin, Shop Admin, and Staff. Role routing happens automatically.
            </p>

            <form onSubmit={handleSubmit} noValidate className="mt-6 space-y-4">
              <div className="space-y-1.5">
                <Label htmlFor="auth-email" className="text-xs font-semibold text-[#1D1D1F]">
                  Email address
                </Label>
                <div className="relative">
                  <Mail className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-[#8E8E93]" strokeWidth={1.75} />
                  <Input
                    id="auth-email"
                    type="email"
                    autoComplete="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="name@shopos.demo"
                    className="h-11 rounded-xl border-[#E5E5EA] bg-[#F5F5F7]/60 pl-10 text-[14px] focus:border-[#007AFF] focus:bg-white"
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="auth-password" className="text-xs font-semibold text-[#1D1D1F]">
                  Password
                </Label>
                <div className="relative">
                  <Lock className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-[#8E8E93]" strokeWidth={1.75} />
                  <Input
                    id="auth-password"
                    type={showPassword ? "text" : "password"}
                    autoComplete="current-password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Enter password"
                    className="h-11 rounded-xl border-[#E5E5EA] bg-[#F5F5F7]/60 pl-10 pr-10 text-[14px] focus:border-[#007AFF] focus:bg-white"
                  />
                  <button
                    type="button"
                    aria-label={showPassword ? "Hide password" : "Show password"}
                    onClick={() => setShowPassword((v) => !v)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-[#8E8E93] hover:text-[#1D1D1F]"
                  >
                    {showPassword ? <EyeOff className="size-4" strokeWidth={1.75} /> : <Eye className="size-4" strokeWidth={1.75} />}
                  </button>
                </div>
              </div>

              {errorMsg && (
                <div
                  role="alert"
                  className="rounded-xl border border-[#FF3B30]/25 bg-[#FF3B30]/10 px-3.5 py-2.5 text-xs font-medium text-[#D70015]"
                >
                  {errorMsg}
                </div>
              )}

              <Button
                type="submit"
                size="lg"
                disabled={submitting}
                className="min-h-[46px] w-full rounded-full bg-[#007AFF] text-[14px] font-semibold text-white hover:bg-[#0066CC]"
              >
                {submitting ? (
                  <>
                    <Loader2 className="size-4 animate-spin" /> Signing in...
                  </>
                ) : (
                  <>
                    Sign in <ArrowRight className="size-4" strokeWidth={1.75} />
                  </>
                )}
              </Button>
            </form>

            <div className="mt-6 rounded-2xl bg-[#F5F5F7] p-3.5 text-xs text-[#6E6E73]">
              <span className="font-semibold text-[#1D1D1F]">Customer?</span> No account is needed to upload and print documents.{" "}
              <Link to="/print" className="font-semibold text-[#007AFF] hover:underline">
                Open Guest Print Kiosk →
              </Link>
            </div>
          </section>

          {/* Right: 3 Demo Account Cards */}
          <section className="space-y-3">
            <div className="px-1">
              <p className="text-[11px] font-semibold uppercase tracking-[0.06em] text-[#8E8E93]">
                Quick Demo Access
              </p>
              <h2 className="text-lg font-bold tracking-tight text-[#1D1D1F]">
                Choose a Demo Account
              </h2>
            </div>

            <div className="grid gap-3">
              {DEMO_CARDS.map((card) => {
                const Icon = card.icon;
                return (
                  <div
                    key={card.key}
                    className="flex flex-col justify-between gap-4 rounded-[20px] border border-[#E5E5EA] bg-white p-4 shadow-[0_2px_10px_rgba(0,0,0,0.03)] transition-all hover:border-[#D1D1D6] hover:shadow-[0_6px_20px_rgba(0,0,0,0.06)] sm:flex-row sm:items-center md:p-5"
                  >
                    <div className="flex items-start gap-3.5">
                      <span className="inline-flex size-11 shrink-0 items-center justify-center rounded-2xl bg-[#007AFF]/10 text-[#007AFF]">
                        <Icon className="size-5" strokeWidth={1.75} />
                      </span>
                      <div className="min-w-0">
                        <div className="flex items-center gap-2">
                          <h3 className="text-[15px] font-semibold text-[#1D1D1F]">{card.title}</h3>
                          <span className="rounded-full bg-[#F5F5F7] px-2 py-0.5 text-[10px] font-semibold text-[#6E6E73]">
                            {ROLE_REDIRECT[card.key]}
                          </span>
                        </div>
                        <p className="mt-0.5 text-xs text-[#6E6E73]">{card.subtitle}</p>
                        <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-[11px] text-[#6E6E73]">
                          <span>
                            Email:{" "}
                            <code className="rounded-md bg-[#F5F5F7] px-1.5 py-0.5 font-mono font-medium text-[#1D1D1F]">
                              {card.account.email}
                            </code>
                          </span>
                          <span>
                            Password:{" "}
                            <code className="rounded-md bg-[#F5F5F7] px-1.5 py-0.5 font-mono font-medium text-[#1D1D1F]">
                              {card.account.password}
                            </code>
                          </span>
                        </div>
                      </div>
                    </div>

                    <Button
                      type="button"
                      size="sm"
                      disabled={submitting}
                      onClick={() => void handleUseDemo(card.key)}
                      className="min-h-[40px] shrink-0 rounded-full bg-[#1D1D1F] px-4 text-xs font-semibold text-white hover:bg-[#3A3A3C]"
                    >
                      Use Demo
                    </Button>
                  </div>
                );
              })}
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
