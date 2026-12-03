import { useState } from "react";
import { createFileRoute, useNavigate, useSearch } from "@tanstack/react-router";
import { motion } from "motion/react";
import { KeyRound, Loader2 } from "lucide-react";
import { toast } from "sonner";

import { LogoMark } from "@/components/brand/logo";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { supabase } from "@/integrations/supabase/client";

const title = "Set a new password — SkipPrint";
const description =
  "Set a new SkipPrint staff password before opening the operator or admin console for the first time.";

export const Route = createFileRoute("/change-password")({
  head: () => ({
    meta: [
      { title },
      { name: "description", content: description },
      { property: "og:title", content: title },
      { property: "og:description", content: description },
    ],
  }),
  validateSearch: (search: Record<string, unknown>) => ({
    redirect: typeof search["redirect"] === "string" ? (search["redirect"] as string) : undefined,
  }),
  component: ChangePasswordPage,
});

function ChangePasswordPage() {
  const navigate = useNavigate();
  const { redirect } = useSearch({ from: "/change-password" });
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [busy, setBusy] = useState(false);

  const target =
    redirect && redirect.startsWith("/") && !redirect.startsWith("//") ? redirect : "/admin";

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    if (password !== confirm) {
      toast.error("Passwords don't match");
      return;
    }
    setBusy(true);
    try {
      const { error } = await supabase.auth.updateUser({ password });
      if (error) throw error;
      const { data } = await supabase.auth.getUser();
      if (data.user?.id) {
        await supabase
          .from("profiles")
          .update({ must_change_password: false })
          .eq("id", data.user.id);
      }
      toast.success("Password updated");
      navigate({ to: target });
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Could not update the password");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="flex min-h-[calc(100vh-80px)] items-center justify-center bg-[#F5F5F7] px-4 py-10 md:py-16">
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35 }}
        className="w-full max-w-md rounded-[24px] border border-[#E5E5EA] bg-white px-6 py-8 shadow-[0_8px_32px_rgba(0,0,0,0.06)]"
      >
        <div className="flex flex-col items-center text-center">
          <LogoMark className="size-12" />
          <h1 className="mt-4 text-2xl font-bold tracking-tight text-[#1D1D1F]">
            Set a new password
          </h1>
          <p className="mt-1.5 text-sm text-[#6E6E73]">
            For security, the default password must be changed before you continue.
          </p>
        </div>

        <form className="mt-7 space-y-4" onSubmit={submit}>
          <div className="space-y-1.5">
            <Label htmlFor="new-password" className="text-xs font-semibold text-[#1D1D1F]">
              New password
            </Label>
            <Input
              id="new-password"
              type="password"
              required
              minLength={8}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              autoComplete="new-password"
              className="h-11 rounded-xl border-[#E5E5EA] bg-[#F5F5F7]/60 focus:border-[#007AFF] focus:bg-white"
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="confirm-password" className="text-xs font-semibold text-[#1D1D1F]">
              Confirm password
            </Label>
            <Input
              id="confirm-password"
              type="password"
              required
              minLength={8}
              value={confirm}
              onChange={(e) => setConfirm(e.target.value)}
              autoComplete="new-password"
              className="h-11 rounded-xl border-[#E5E5EA] bg-[#F5F5F7]/60 focus:border-[#007AFF] focus:bg-white"
            />
          </div>
          <Button
            type="submit"
            size="lg"
            className="min-h-[46px] w-full rounded-full bg-[#007AFF] text-[14px] font-semibold text-white hover:bg-[#0066CC]"
            disabled={busy}
          >
            {busy ? <Loader2 className="size-4 animate-spin" /> : <KeyRound className="size-4" strokeWidth={1.75} />}
            Update password
          </Button>
        </form>
      </motion.div>
    </div>
  );
}
