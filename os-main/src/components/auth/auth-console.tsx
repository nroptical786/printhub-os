import { useEffect, useMemo, useState } from "react";
import { Link, useNavigate } from "@tanstack/react-router";
import { motion } from "motion/react";
import {
  BarChart3,
  Check,
  Cloud,
  FileText,
  IdCard,
  Loader2,
  LockKeyhole,
  LogIn,
  Printer,
  ShieldHalf,
  Store,
  Zap,
} from "lucide-react";
import { toast } from "sonner";

import illustration from "@/assets/auth-illustration.jpg";
import { Logo, LogoMark } from "@/components/brand/logo";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { supabase } from "@/integrations/supabase/client";
import { lovable } from "@/integrations/lovable/index";
import type { AppRole } from "@/lib/auth";
import {
  DEFAULT_ADMIN_EMAIL,
  DEFAULT_ADMIN_PASSWORD,
  ensureDefaultAdmin,
} from "@/lib/setup.functions";

const features = [
  { icon: Printer, label: "Print jobs" },
  { icon: FileText, label: "Resume builder" },
  { icon: IdCard, label: "Passport photo maker" },
  { icon: FileText, label: "PDF editor" },
  { icon: BarChart3, label: "Reports" },
  { icon: BarChart3, label: "Shop analytics" },
  { icon: Zap, label: "Fast printing" },
  { icon: Cloud, label: "Cloud sync" },
  { icon: LockKeyhole, label: "Secure access" },
  { icon: Store, label: "Multi-shop management" },
];

export function AuthConsole({ role }: { role: AppRole }) {
  const navigate = useNavigate();
  const isAdmin = role === "admin";
  const dashboard = isAdmin ? "/admin" : "/operator";

  const [mode, setMode] = useState<"signin" | "signup">("signin");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [fullName, setFullName] = useState("");
  const [remember, setRemember] = useState(true);
  const [busy, setBusy] = useState(false);
  const [seeded, setSeeded] = useState(false);

  const rememberKey = useMemo(() => `shopos:last-email:${role}`, [role]);

  useEffect(() => {
    const saved = window.localStorage.getItem(rememberKey);
    if (saved) setEmail(saved);
  }, [rememberKey]);

  // First setup only: create the default admin when the network has none.
  useEffect(() => {
    if (!isAdmin) return;
    let cancelled = false;
    ensureDefaultAdmin()
      .then((res) => {
        if (!cancelled && res?.created) setSeeded(true);
      })
      .catch(() => {
        /* setup already done or unavailable — sign in normally */
      });
    return () => {
      cancelled = true;
    };
  }, [isAdmin]);

  /** Strict RBAC: the session must carry THIS console's role or it is rejected. */
  async function completeSignIn() {
    const { data } = await supabase.auth.getUser();
    const userId = data.user?.id;
    if (!userId) {
      toast.error("Could not read your session. Please try again.");
      return;
    }

    const { data: roleRows } = await supabase
      .from("user_roles")
      .select("role")
      .eq("user_id", userId);
    const roles = (roleRows ?? []).map((r) => r.role as AppRole);

    if (!roles.includes(role)) {
      await supabase.auth.signOut();
      toast.error(
        isAdmin
          ? "This account is not an admin. Use the Shop Operator login instead."
          : "This account is not a shop operator. Use the Admin login instead.",
      );
      return;
    }

    if (remember) window.localStorage.setItem(rememberKey, email);
    else window.localStorage.removeItem(rememberKey);

    const { data: profile } = await supabase
      .from("profiles")
      .select("must_change_password")
      .eq("id", userId)
      .maybeSingle();

    if (profile?.must_change_password) {
      navigate({ to: "/change-password", search: { redirect: dashboard } });
      return;
    }
    navigate({ to: dashboard });
  }

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    setBusy(true);
    try {
      if (mode === "signup") {
        const { error } = await supabase.auth.signUp({
          email,
          password,
          options: {
            emailRedirectTo: `${window.location.origin}/auth/operator`,
            data: { full_name: fullName },
          },
        });
        if (error) throw error;
        toast.success("Account created. Ask a network admin to grant operator access.");
        setMode("signin");
      } else {
        const { error } = await supabase.auth.signInWithPassword({ email, password });
        if (error) throw error;
        await completeSignIn();
      }
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Something went wrong");
    } finally {
      setBusy(false);
    }
  }

  async function google() {
    setBusy(true);
    const result = await lovable.auth.signInWithOAuth("google", {
      redirect_uri: window.location.origin,
    });
    if (result.error) {
      setBusy(false);
      toast.error("Google sign-in failed. Please try again.");
      return;
    }
    if (result.redirected) return;
    await completeSignIn();
    setBusy(false);
  }

  async function forgotPassword() {
    if (!email) {
      toast.error("Enter your email first, then tap Forgot password.");
      return;
    }
    const { error } = await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: `${window.location.origin}/reset-password`,
    });
    if (error) toast.error(error.message);
    else toast.success("Password reset link sent. Check your inbox.");
  }

  const Icon = isAdmin ? ShieldHalf : Printer;

  return (
    <div className="grid min-h-screen lg:grid-cols-[40fr_60fr]">
      {/* Left brand panel — desktop only */}
      <aside className="relative hidden overflow-hidden lg:flex lg:flex-col lg:justify-between">
        <div className="gradient-primary absolute inset-0" aria-hidden="true" />
        <div
          className="absolute -left-24 top-1/3 size-[420px] rounded-full bg-primary-foreground/10 blur-3xl"
          aria-hidden="true"
        />
        <div className="relative flex flex-col gap-8 px-12 py-14 text-primary-foreground">
          <Logo className="[&_p]:text-primary-foreground" />
          <div>
            <h2 className="max-w-sm text-4xl font-extrabold leading-tight tracking-tight">
              The operating system for modern print shops.
            </h2>
            <p className="mt-4 max-w-sm text-sm leading-relaxed text-primary-foreground/80">
              One secure workspace for counter jobs, printers, tools and network-wide analytics.
            </p>
          </div>
          <img
            src={illustration}
            alt="SkipPrint dashboard, printer, documents and cloud sync illustration"
            width={1024}
            height={1024}
            loading="lazy"
            className="mx-auto w-full max-w-sm rounded-4xl shadow-float"
          />
        </div>
        <div className="relative grid grid-cols-2 gap-2 px-12 pb-14 text-primary-foreground">
          {features.map(({ icon: FeatureIcon, label }) => (
            <span
              key={label}
              className="flex items-center gap-2 rounded-2xl bg-primary-foreground/10 px-3 py-2 text-xs font-semibold backdrop-blur-md"
            >
              <Check className="size-3.5 shrink-0" />
              <FeatureIcon className="size-3.5 shrink-0 opacity-80" />
              {label}
            </span>
          ))}
        </div>
      </aside>

      {/* Right auth card */}
      <main className="flex items-center justify-center px-4 py-10 pb-[max(2.5rem,env(safe-area-inset-bottom))] md:px-10">
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45 }}
          className="glass-strong w-full max-w-md rounded-4xl px-6 py-9 shadow-float md:px-9 md:py-11"
        >
          <div className="flex flex-col items-center text-center">
            <LogoMark className="size-16" />
            <span className="mt-4 inline-flex items-center gap-2 rounded-full bg-primary-soft px-3 py-1 text-xs font-bold uppercase tracking-wider text-primary">
              <Icon className="size-3.5" />
              {isAdmin ? "Admin console" : "Shop operator console"}
            </span>
            <h1 className="mt-3 text-3xl font-extrabold tracking-tight">
              {mode === "signin"
                ? isAdmin
                  ? "Admin sign in"
                  : "Operator sign in"
                : "Create operator account"}
            </h1>
            <p className="mt-2 text-sm text-muted-foreground">
              {isAdmin
                ? "Admin accounts only. Shops, subscriptions, pricing and analytics."
                : "Operator accounts only. Print centre, printers, tools and reports."}
            </p>
          </div>

          {seeded && isAdmin && (
            <div className="mt-6 rounded-3xl bg-primary-soft/70 p-4 text-sm">
              <p className="font-bold">First-time setup</p>
              <p className="mt-1 text-muted-foreground">
                A default admin was created: <strong>{DEFAULT_ADMIN_EMAIL}</strong> /{" "}
                <strong>{DEFAULT_ADMIN_PASSWORD}</strong>. You'll set a new password right after
                signing in.
              </p>
            </div>
          )}

          <form className="mt-8 space-y-5" onSubmit={submit}>
            {mode === "signup" && (
              <div className="space-y-2">
                <Label htmlFor="fullName">Full name</Label>
                <Input
                  id="fullName"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="Ibrahim Khan"
                  autoComplete="name"
                  className="h-12 rounded-2xl"
                />
              </div>
            )}
            <div className="space-y-2">
              <Label htmlFor="email">Email</Label>
              <Input
                id="email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder={isAdmin ? "admin@shopos.local" : "you@shop.com"}
                autoComplete="email"
                className="h-12 rounded-2xl"
              />
            </div>
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <Label htmlFor="password">Password</Label>
                {mode === "signin" && (
                  <button
                    type="button"
                    onClick={forgotPassword}
                    className="text-xs font-semibold text-primary underline-offset-4 hover:underline"
                  >
                    Forgot password?
                  </button>
                )}
              </div>
              <Input
                id="password"
                type="password"
                required
                minLength={6}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                autoComplete={mode === "signin" ? "current-password" : "new-password"}
                className="h-12 rounded-2xl"
              />
            </div>

            {mode === "signin" && (
              <label className="flex items-center gap-2.5 text-sm text-muted-foreground">
                <Checkbox
                  checked={remember}
                  onCheckedChange={(v) => setRemember(v === true)}
                  aria-label="Remember me"
                />
                Remember me on this device
              </label>
            )}

            <Button type="submit" variant="hero" size="xl" className="w-full" disabled={busy}>
              {busy ? <Loader2 className="animate-spin" /> : <LogIn />}
              {mode === "signin"
                ? isAdmin
                  ? "Sign in as admin"
                  : "Sign in as operator"
                : "Create account"}
            </Button>
          </form>

          <div className="my-6 flex items-center gap-3 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
            <span className="h-px flex-1 bg-border" />
            or
            <span className="h-px flex-1 bg-border" />
          </div>

          <Button variant="glass" size="xl" className="w-full" onClick={google} disabled={busy}>
            Continue with Google
          </Button>

          {!isAdmin && (
            <button
              type="button"
              className="mt-6 w-full text-sm text-muted-foreground underline-offset-4 hover:underline"
              onClick={() => setMode(mode === "signin" ? "signup" : "signin")}
            >
              {mode === "signin"
                ? "Need an operator account? Create one"
                : "Already have an account? Sign in"}
            </button>
          )}

          <div className="mt-6 text-center">
            <Button asChild variant="ghost" size="sm">
              <Link to={isAdmin ? "/auth/operator" : "/auth/admin"}>
                {isAdmin ? "Shop operator login" : "Admin login"}
              </Link>
            </Button>
          </div>
        </motion.div>
      </main>
    </div>
  );
}
