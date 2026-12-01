import { createFileRoute, Link } from "@tanstack/react-router";
import { motion } from "motion/react";
import { ChevronRight, KeyRound, Printer, Settings, ShieldHalf, Store } from "lucide-react";
import { toast } from "sonner";

import { LogoMark } from "@/components/brand/logo";
import { Button } from "@/components/ui/button";
import { OperatorHeader } from "@/components/shell/operator-shell";
import { useAuth } from "@/lib/auth";

const title = "Operator profile — Shop OS";
const description =
  "Shop OS operator profile: printers, shop settings, password change and session controls.";

export const Route = createFileRoute("/operator/profile")({
  head: () => ({
    meta: [
      { title },
      { name: "description", content: description },
      { property: "og:title", content: title },
      { property: "og:description", content: description },
    ],
  }),
  component: OperatorProfile,
});

function OperatorProfile() {
  const { user, roles, signOut } = useAuth();
  const isAdmin = roles.includes("admin");

  return (
    <div className="mx-auto w-full max-w-3xl px-4 pt-6 md:px-8 md:pt-10">
      <OperatorHeader title="Profile" subtitle="Your shop, devices and account" />

      <motion.div
        initial={{ opacity: 0, y: 14 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.45 }}
        className="surface-card mt-6 flex flex-col items-center px-6 py-8 text-center"
      >
        <LogoMark className="size-14" />
        <p className="mt-4 text-base font-extrabold">{user?.email ?? "Signed out"}</p>
        <p className="mt-1 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
          {roles.length ? roles.join(" · ") : "No role assigned"}
        </p>
      </motion.div>

      <section className="surface-card mt-5 divide-y divide-border/60 overflow-hidden p-2">
        <Link
          to="/operator/printers"
          className="flex w-full items-center gap-4 rounded-3xl px-4 py-4 text-left transition-colors hover:bg-accent/60"
        >
          <span className="inline-flex size-10 shrink-0 items-center justify-center rounded-2xl bg-primary-soft text-primary">
            <Printer className="size-5" />
          </span>
          <span className="min-w-0 flex-1">
            <span className="block text-sm font-bold">Printers</span>
            <span className="block text-xs text-muted-foreground">Status, paper and toner</span>
          </span>
          <ChevronRight className="size-5 shrink-0 text-muted-foreground" />
        </Link>

        <Link
          to="/operator/settings"
          className="flex w-full items-center gap-4 rounded-3xl px-4 py-4 text-left transition-colors hover:bg-accent/60"
        >
          <span className="inline-flex size-10 shrink-0 items-center justify-center rounded-2xl bg-primary-soft text-primary">
            <Settings className="size-5" />
          </span>
          <span className="min-w-0 flex-1">
            <span className="block text-sm font-bold">Shop settings</span>
            <span className="block text-xs text-muted-foreground">Availability and rate card</span>
          </span>
          <ChevronRight className="size-5 shrink-0 text-muted-foreground" />
        </Link>

        <Link
          to="/change-password"
          search={{ redirect: "/operator/profile" }}
          className="flex w-full items-center gap-4 rounded-3xl px-4 py-4 text-left transition-colors hover:bg-accent/60"
        >
          <span className="inline-flex size-10 shrink-0 items-center justify-center rounded-2xl bg-primary-soft text-primary">
            <KeyRound className="size-5" />
          </span>
          <span className="min-w-0 flex-1">
            <span className="block text-sm font-bold">Change password</span>
            <span className="block text-xs text-muted-foreground">Update your staff password</span>
          </span>
          <ChevronRight className="size-5 shrink-0 text-muted-foreground" />
        </Link>

        {isAdmin && (
          <Link
            to="/admin"
            className="flex w-full items-center gap-4 rounded-3xl px-4 py-4 text-left transition-colors hover:bg-accent/60"
          >
            <span className="inline-flex size-10 shrink-0 items-center justify-center rounded-2xl bg-primary-soft text-primary">
              <ShieldHalf className="size-5" />
            </span>
            <span className="min-w-0 flex-1">
              <span className="block text-sm font-bold">Admin panel</span>
              <span className="block text-xs text-muted-foreground">Network-wide controls</span>
            </span>
            <ChevronRight className="size-5 shrink-0 text-muted-foreground" />
          </Link>
        )}
      </section>

      <div className="mt-5 flex flex-col gap-3 sm:flex-row">
        <Button asChild variant="glass" size="lg" className="w-full sm:w-auto">
          <Link to="/">
            <Store />
            Customer app
          </Link>
        </Button>
        <Button
          variant="glass"
          size="lg"
          className="w-full sm:w-auto"
          onClick={async () => {
            await signOut();
            toast.success("Signed out");
          }}
        >
          Sign out
        </Button>
      </div>
    </div>
  );
}
