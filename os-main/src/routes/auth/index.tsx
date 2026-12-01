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
      { title: "Sign In — Shop OS Demo" },
      {
        name: "description",
        content:
          "Unified Shop OS sign-in portal for Master Admin, Shop Admin, and Staff demo accounts.",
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
    <div className="min-h-screen bg-background px-4 py-6 md:px-8 md:py-10">
      <div className="mx-auto max-w-5xl space-y-6">
        {/* Top bar */}
        <header className="surface-card flex flex-wrap items-center justify-between gap-3 px-5 py-3.5">
          <div className="flex items-center gap-3">
            <Link to="/" aria-label="Shop OS Home">
              <Logo subtitle="Demo Portal" />
            </Link>
            <Badge className="rounded-full bg-primary-soft px-2.5 py-0.5 text-[11px] font-bold text-primary border-none">
              DEMO MODE
            </Badge>
          </div>
          <div className="flex items-center gap-2">
            <Button asChild variant="ghost" size="sm" className="rounded-2xl">
              <Link to="/">Customer Home</Link>
            </Button>
            <Button asChild variant="hero" size="sm" className="rounded-2xl gap-1.5">
              <Link to="/print">
                <Printer className="size-4" /> Guest Print
              </Link>
            </Button>
          </div>
        </header>

        {/* Active session banner if already logged in */}
        {user && currentRole && ROLE_REDIRECT[currentRole] && (
          <div className="surface-card flex flex-wrap items-center justify-between gap-3 border-primary/30 bg-primary-soft/40 px-5 py-4">
            <div className="flex items-center gap-3">
              <CheckCircle2 className="size-5 text-primary shrink-0" />
              <div>
                <p className="text-sm font-bold text-foreground">
                  Signed in as {user.email} ({currentRole})
                </p>
                <p className="text-xs text-muted-foreground">
                  Jump directly to your dashboard or switch to another demo account below.
                </p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <Button asChild variant="hero" size="sm" className="rounded-2xl">
                <Link to={ROLE_REDIRECT[currentRole]}>Open Dashboard</Link>
              </Button>
              <Button
                variant="outline"
                size="sm"
                className="rounded-2xl"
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
          {/* Left: Unified Sign-In Form */}
          <section className="surface-card p-6 md:p-8 shadow-float">
            <p className="text-xs font-bold uppercase tracking-wider text-primary">
              Unified Role Sign In
            </p>
            <h1 className="mt-1.5 text-2xl font-extrabold tracking-tight text-foreground">
              Sign in to Shop OS
            </h1>
            <p className="mt-1 text-sm text-muted-foreground">
              One login portal for Master Admin, Shop Admin, and Staff. Role routing happens automatically.
            </p>

            <form onSubmit={handleSubmit} noValidate className="mt-6 space-y-4">
              <div className="space-y-1.5">
                <Label htmlFor="auth-email" className="text-xs font-semibold">
                  Email address
                </Label>
                <div className="relative">
                  <Mail className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
                  <Input
                    id="auth-email"
                    type="email"
                    autoComplete="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="name@shopos.demo"
                    className="h-11 rounded-2xl pl-10"
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="auth-password" className="text-xs font-semibold">
                  Password
                </Label>
                <div className="relative">
                  <Lock className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
                  <Input
                    id="auth-password"
                    type={showPassword ? "text" : "password"}
                    autoComplete="current-password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Enter password"
                    className="h-11 rounded-2xl pl-10 pr-10"
                  />
                  <button
                    type="button"
                    aria-label={showPassword ? "Hide password" : "Show password"}
                    onClick={() => setShowPassword((v) => !v)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                  >
                    {showPassword ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
                  </button>
                </div>
              </div>

              {errorMsg && (
                <div
                  role="alert"
                  className="rounded-2xl border border-destructive/30 bg-destructive/10 px-3.5 py-2.5 text-xs font-semibold text-destructive"
                >
                  {errorMsg}
                </div>
              )}

              <Button
                type="submit"
                variant="hero"
                size="lg"
                disabled={submitting}
                className="w-full rounded-2xl"
              >
                {submitting ? (
                  <>
                    <Loader2 className="size-4 animate-spin" /> Signing in...
                  </>
                ) : (
                  <>
                    Sign in <ArrowRight className="size-4" />
                  </>
                )}
              </Button>
            </form>

            <div className="mt-6 rounded-2xl bg-muted/60 p-3.5 text-xs text-muted-foreground">
              <span className="font-semibold text-foreground">Customer?</span> No account is needed to upload and print documents.{" "}
              <Link to="/print" className="font-bold text-primary hover:underline">
                Open Guest Print Kiosk →
              </Link>
            </div>
          </section>

          {/* Right: 3 Demo Account Cards */}
          <section className="space-y-3">
            <div className="px-1">
              <p className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
                Quick Demo Access
              </p>
              <h2 className="text-lg font-extrabold text-foreground">
                Choose a Demo Account
              </h2>
            </div>

            <div className="grid gap-3">
              {DEMO_CARDS.map((card) => {
                const Icon = card.icon;
                return (
                  <div
                    key={card.key}
                    className="surface-card flex flex-col justify-between gap-4 p-5 transition-shadow hover:shadow-float sm:flex-row sm:items-center"
                  >
                    <div className="flex items-start gap-3.5">
                      <span className="inline-flex size-11 shrink-0 items-center justify-center rounded-2xl bg-primary-soft text-primary">
                        <Icon className="size-5" />
                      </span>
                      <div className="min-w-0">
                        <div className="flex items-center gap-2">
                          <h3 className="text-sm font-extrabold text-foreground">{card.title}</h3>
                          <Badge variant="secondary" className="text-[10px] font-bold">
                            {ROLE_REDIRECT[card.key]}
                          </Badge>
                        </div>
                        <p className="mt-0.5 text-xs text-muted-foreground">{card.subtitle}</p>
                        <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-[11px] text-muted-foreground">
                          <span>
                            Email:{" "}
                            <code className="rounded bg-muted px-1.5 py-0.5 font-mono font-semibold text-foreground">
                              {card.account.email}
                            </code>
                          </span>
                          <span>
                            Password:{" "}
                            <code className="rounded bg-muted px-1.5 py-0.5 font-mono font-semibold text-foreground">
                              {card.account.password}
                            </code>
                          </span>
                        </div>
                      </div>
                    </div>

                    <Button
                      type="button"
                      variant="hero"
                      size="sm"
                      disabled={submitting}
                      onClick={() => void handleUseDemo(card.key)}
                      className="shrink-0 rounded-2xl"
                    >
                      Use Demo Account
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
