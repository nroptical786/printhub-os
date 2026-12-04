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
  User,
  UserCheck,
} from "lucide-react";
import { toast } from "sonner";

import { AppleSegmentedControl } from "@/components/apple-ui";
import { Logo } from "@/components/brand/logo";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { IS_DEMO_LOGIN_ENABLED } from "@/lib/api";
import { DEMO_ACCOUNTS, useAuth } from "@/lib/auth";

export const Route = createFileRoute("/auth/")({
  head: () => ({
    meta: [
      { title: "Sign In — SkipPrint" },
      {
        name: "description",
        content:
          "Sign in or create a SkipPrint account for Shop Owners, Staff, Customers, and Master Admin.",
      },
    ],
  }),
  component: UnifiedAuthPage,
});

const ROLE_REDIRECT: Record<"admin" | "operator" | "staff" | "customer", string> = {
  admin: "/admin",
  operator: "/operator/jobs",
  staff: "/staff",
  customer: "/print",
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
  const { signInWithEmail, registerAccount, signInAsDemo, user, roles, signOut } = useAuth();
  const navigate = useNavigate();

  const [mode, setMode] = useState<"signin" | "register">("signin");
  const [accountType, setAccountType] = useState<"operator" | "customer">("operator");
  const [name, setName] = useState("");
  const [shopName, setShopName] = useState("");
  const [city, setCity] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const handleUseDemo = async (roleKey: "admin" | "operator" | "staff") => {
    if (!IS_DEMO_LOGIN_ENABLED) return;
    setSubmitting(true);
    await signInAsDemo(roleKey);
    toast.success(`Signed in (sandbox demo)`);
    setSubmitting(false);
    void navigate({ to: ROLE_REDIRECT[roleKey] });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    const cleanEmail = email.trim();
    if (!cleanEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
      setErrorMsg("Please enter a valid email address.");
      return;
    }
    if (!password || (mode === "register" && password.length < 8)) {
      setErrorMsg(
        mode === "register"
          ? "Password must be at least 8 characters."
          : "Password is required.",
      );
      return;
    }

    setSubmitting(true);
    if (mode === "signin") {
      const res = await signInWithEmail(cleanEmail, password);
      setSubmitting(false);
      if (!res.ok) {
        setErrorMsg(res.error);
        toast.error(res.error);
        return;
      }
      toast.success(`Welcome back, ${res.account.name}`);
      void navigate({ to: ROLE_REDIRECT[res.account.role] });
    } else {
      if (!name.trim()) {
        setSubmitting(false);
        setErrorMsg("Full name is required.");
        return;
      }
      if (accountType === "operator" && !shopName.trim()) {
        setSubmitting(false);
        setErrorMsg("Shop name is required for Shop Owner accounts.");
        return;
      }
      const res = await registerAccount({
        name: name.trim(),
        email: cleanEmail,
        password,
        role: accountType,
        shopName: accountType === "operator" ? shopName.trim() : undefined,
        city: accountType === "operator" ? city.trim() : undefined,
      });
      setSubmitting(false);
      if (!res.ok) {
        setErrorMsg(res.error);
        toast.error(res.error);
        return;
      }
      toast.success(`Account created! Welcome to SkipPrint, ${res.account.name}`);
      void navigate({ to: ROLE_REDIRECT[res.account.role] });
    }
  };

  const currentRole = roles[0] as "admin" | "operator" | "staff" | "customer" | undefined;

  return (
    <div className="min-h-screen bg-[#F5F5F7] text-[#1D1D1F] dark:bg-black dark:text-[#F5F5F7] px-4 py-6 md:px-8 md:py-10">
      <div className="mx-auto max-w-5xl space-y-6">
        {/* Apple Liquid Glass Top Bar */}
        <header className="liquid-glass-bar flex flex-wrap items-center justify-between gap-3 rounded-[22px] px-4 py-3 md:px-5">
          <div className="flex items-center gap-3">
            <Link to="/" aria-label="SkipPrint Home">
              <Logo subtitle="Counter & Document OS" />
            </Link>
          </div>
          <div className="flex items-center gap-2">
            <Button
              asChild
              variant="ghost"
              size="sm"
              className="min-h-[40px] rounded-full text-xs font-medium text-[#1D1D1F] hover:bg-black/[0.04] dark:text-white dark:hover:bg-white/10"
            >
              <Link to="/">Customer Home</Link>
            </Button>
            <Button
              asChild
              size="sm"
              className="min-h-[40px] rounded-full bg-[#007AFF] px-4 text-xs font-semibold text-white hover:bg-[#0066CC] gap-1.5"
            >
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
                <p className="text-sm font-semibold">
                  Signed in as {user.email} ({currentRole})
                </p>
                <p className="text-xs text-[#6E6E73] dark:text-[#8E8E93]">
                  Open your dashboard or sign out to switch accounts.
                </p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <Button
                asChild
                size="sm"
                className="min-h-[40px] rounded-full bg-[#007AFF] px-4 text-xs font-semibold text-white hover:bg-[#0066CC]"
              >
                <Link to={ROLE_REDIRECT[currentRole]}>Open Dashboard</Link>
              </Button>
              <Button
                variant="outline"
                size="sm"
                className="min-h-[40px] rounded-full border-[#E5E5EA] bg-white text-xs font-semibold text-[#1D1D1F] dark:border-white/15 dark:bg-[#1C1C1E] dark:text-white"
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

        <div
          className={
            IS_DEMO_LOGIN_ENABLED
              ? "grid gap-6 lg:grid-cols-[1fr_1.15fr] lg:items-start"
              : "mx-auto max-w-md"
          }
        >
          {/* Unified Production Sign-In / Registration Card */}
          <section className="rounded-[24px] border border-[#E5E5EA] bg-white p-6 shadow-[0_4px_24px_rgba(0,0,0,0.04)] dark:border-white/10 dark:bg-[#1C1C1E] md:p-8">
            <div className="mb-5">
              <AppleSegmentedControl
                fullWidth
                value={mode}
                onChange={(v) => {
                  setMode(v);
                  setErrorMsg(null);
                }}
                options={[
                  { value: "signin", label: "Sign In" },
                  { value: "register", label: "Create Account" },
                ]}
              />
            </div>

            <p className="text-[11px] font-semibold uppercase tracking-[0.06em] text-[#007AFF] dark:text-[#0A84FF]">
              SkipPrint Account
            </p>
            <h1 className="mt-1 text-[24px] leading-tight font-bold tracking-tight">
              {mode === "signin" ? "Sign in to SkipPrint" : "Create your SkipPrint account"}
            </h1>
            <p className="mt-1 text-xs text-[#6E6E73] dark:text-[#8E8E93]">
              {mode === "signin"
                ? "Production authentication for Shop Owners, Staff, Customers, and Master Admin."
                : "Register a real Shop Owner counter or Customer account."}
            </p>

            <form onSubmit={handleSubmit} noValidate className="mt-5 space-y-4">
              {mode === "register" && (
                <>
                  <div className="space-y-1.5">
                    <Label className="text-xs font-semibold">Account Type</Label>
                    <AppleSegmentedControl
                      fullWidth
                      value={accountType}
                      onChange={setAccountType}
                      options={[
                        { value: "operator", label: "Shop Owner" },
                        { value: "customer", label: "Customer" },
                      ]}
                    />
                  </div>

                  <div className="space-y-1.5">
                    <Label htmlFor="auth-name" className="text-xs font-semibold">
                      Full Name
                    </Label>
                    <div className="relative">
                      <User className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-[#8E8E93]" strokeWidth={1.75} />
                      <Input
                        id="auth-name"
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        placeholder="Your full name"
                        className="h-11 rounded-xl border-[#E5E5EA] bg-[#F5F5F7]/60 pl-10 text-[14px] dark:border-white/10 dark:bg-[#2C2C2E]"
                      />
                    </div>
                  </div>

                  {accountType === "operator" && (
                    <div className="grid gap-3 sm:grid-cols-2">
                      <div className="space-y-1.5">
                        <Label htmlFor="auth-shop" className="text-xs font-semibold">
                          Shop Name
                        </Label>
                        <Input
                          id="auth-shop"
                          value={shopName}
                          onChange={(e) => setShopName(e.target.value)}
                          placeholder="e.g. Apex Print Centre"
                          className="h-11 rounded-xl border-[#E5E5EA] bg-[#F5F5F7]/60 text-[14px] dark:border-white/10 dark:bg-[#2C2C2E]"
                        />
                      </div>
                      <div className="space-y-1.5">
                        <Label htmlFor="auth-city" className="text-xs font-semibold">
                          City
                        </Label>
                        <Input
                          id="auth-city"
                          value={city}
                          onChange={(e) => setCity(e.target.value)}
                          placeholder="Hyderabad"
                          className="h-11 rounded-xl border-[#E5E5EA] bg-[#F5F5F7]/60 text-[14px] dark:border-white/10 dark:bg-[#2C2C2E]"
                        />
                      </div>
                    </div>
                  )}
                </>
              )}

              <div className="space-y-1.5">
                <Label htmlFor="auth-email" className="text-xs font-semibold">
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
                    placeholder="you@example.com"
                    className="h-11 rounded-xl border-[#E5E5EA] bg-[#F5F5F7]/60 pl-10 text-[14px] dark:border-white/10 dark:bg-[#2C2C2E]"
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="auth-password" className="text-xs font-semibold">
                  Password
                </Label>
                <div className="relative">
                  <Lock className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-[#8E8E93]" strokeWidth={1.75} />
                  <Input
                    id="auth-password"
                    type={showPassword ? "text" : "password"}
                    autoComplete={mode === "signin" ? "current-password" : "new-password"}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder={mode === "register" ? "Min 8 characters" : "Enter password"}
                    className="h-11 rounded-xl border-[#E5E5EA] bg-[#F5F5F7]/60 pl-10 pr-10 text-[14px] dark:border-white/10 dark:bg-[#2C2C2E]"
                  />
                  <button
                    type="button"
                    aria-label={showPassword ? "Hide password" : "Show password"}
                    onClick={() => setShowPassword((v) => !v)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-[#8E8E93] hover:text-[#1D1D1F] dark:hover:text-white"
                  >
                    {showPassword ? <EyeOff className="size-4" strokeWidth={1.75} /> : <Eye className="size-4" strokeWidth={1.75} />}
                  </button>
                </div>
              </div>

              {errorMsg && (
                <div
                  role="alert"
                  className="rounded-xl border border-[#FF3B30]/25 bg-[#FF3B30]/10 px-3.5 py-2.5 text-xs font-medium text-[#D70015] dark:text-[#FF453A]"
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
                    <Loader2 className="size-4 animate-spin" /> {mode === "signin" ? "Signing in..." : "Creating account..."}
                  </>
                ) : (
                  <>
                    {mode === "signin" ? "Sign in" : "Create account"} <ArrowRight className="size-4" strokeWidth={1.75} />
                  </>
                )}
              </Button>
            </form>

            <div className="mt-6 rounded-2xl bg-[#F5F5F7] p-3.5 text-xs text-[#6E6E73] dark:bg-[#2C2C2E] dark:text-[#AEAEB2]">
              <span className="font-semibold text-[#1D1D1F] dark:text-white">Customer?</span> No account is needed to upload and print documents.{" "}
              <Link to="/print" className="font-semibold text-[#007AFF] hover:underline dark:text-[#0A84FF]">
                Open Guest Print Kiosk →
              </Link>
            </div>
          </section>

          {/* Sandbox Demo Cards — Strictly Disabled in Production */}
          {IS_DEMO_LOGIN_ENABLED && (
            <section className="space-y-3">
              <div className="px-1">
                <p className="text-[11px] font-semibold uppercase tracking-[0.06em] text-[#8E8E93]">
                  Sandbox Demo Access (Dev Only)
                </p>
                <h2 className="text-lg font-bold tracking-tight">Choose a Demo Account</h2>
              </div>

              <div className="grid gap-3">
                {DEMO_CARDS.map((card) => {
                  const Icon = card.icon;
                  return (
                    <div
                      key={card.key}
                      className="flex flex-col justify-between gap-4 rounded-[20px] border border-[#E5E5EA] bg-white p-4 shadow-[0_2px_10px_rgba(0,0,0,0.03)] dark:border-white/10 dark:bg-[#1C1C1E] sm:flex-row sm:items-center md:p-5"
                    >
                      <div className="flex items-start gap-3.5">
                        <span className="inline-flex size-11 shrink-0 items-center justify-center rounded-2xl bg-[#007AFF]/10 text-[#007AFF]">
                          <Icon className="size-5" strokeWidth={1.75} />
                        </span>
                        <div className="min-w-0">
                          <div className="flex items-center gap-2">
                            <h3 className="text-[15px] font-semibold">{card.title}</h3>
                            <Badge variant="secondary" className="text-[10px] font-bold">
                              {ROLE_REDIRECT[card.key]}
                            </Badge>
                          </div>
                          <p className="mt-0.5 text-xs text-[#6E6E73] dark:text-[#8E8E93]">{card.subtitle}</p>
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
          )}
        </div>
      </div>
    </div>
  );
}
