import { createFileRoute, Link } from "@tanstack/react-router";
import { motion } from "motion/react";
import { ChevronRight, KeyRound, Printer, Settings, ShieldHalf, Store } from "lucide-react";
import { toast } from "sonner";

import { AppleCard, AppleInsetList } from "@/components/apple-ui";
import { AppearanceControl } from "@/components/apple-ui/appearance-control";
import { LogoMark } from "@/components/brand/logo";
import { OperatorHeader } from "@/components/shell/operator-shell";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/lib/auth";

const title = "Operator profile — SkipPrint";
const description =
  "SkipPrint operator profile: printers, shop settings, password change and session controls.";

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
    <div className="mx-auto w-full max-w-3xl px-4 pt-6 md:px-8 md:pt-10 space-y-5">
      <OperatorHeader title="Profile" subtitle="Your shop, devices and account" />

      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35 }}
      >
        <AppleCard padding="lg" className="flex flex-col items-center text-center">
          <LogoMark className="size-14" />
          <p className="mt-4 text-base font-bold text-[#1D1D1F]">{user?.email ?? "Signed out"}</p>
          <p className="mt-1 text-xs font-semibold uppercase tracking-wider text-[#6E6E73]">
            {roles.length ? roles.join(" · ") : "No role assigned"}
          </p>
        </AppleCard>
      </motion.div>

      <AppearanceControl />

      <AppleInsetList title="Management">
        <Link
          to="/operator/printers"
          className="flex min-h-[56px] w-full items-center gap-3.5 px-4 py-3 text-left transition-colors hover:bg-[#F5F5F7]/70"
        >
          <span className="inline-flex size-9 shrink-0 items-center justify-center rounded-xl bg-[#007AFF]/10 text-[#007AFF]">
            <Printer className="size-4.5" strokeWidth={1.75} />
          </span>
          <span className="min-w-0 flex-1">
            <span className="block text-sm font-semibold text-[#1D1D1F]">Printers</span>
            <span className="block text-xs text-[#6E6E73]">Status, paper and toner</span>
          </span>
          <ChevronRight className="size-4 shrink-0 text-[#8E8E93]" strokeWidth={1.75} />
        </Link>

        <Link
          to="/operator/settings"
          className="flex min-h-[56px] w-full items-center gap-3.5 px-4 py-3 text-left transition-colors hover:bg-[#F5F5F7]/70"
        >
          <span className="inline-flex size-9 shrink-0 items-center justify-center rounded-xl bg-[#007AFF]/10 text-[#007AFF]">
            <Settings className="size-4.5" strokeWidth={1.75} />
          </span>
          <span className="min-w-0 flex-1">
            <span className="block text-sm font-semibold text-[#1D1D1F]">Shop settings</span>
            <span className="block text-xs text-[#6E6E73]">Availability and rate card</span>
          </span>
          <ChevronRight className="size-4 shrink-0 text-[#8E8E93]" strokeWidth={1.75} />
        </Link>

        <Link
          to="/change-password"
          search={{ redirect: "/operator/profile" }}
          className="flex min-h-[56px] w-full items-center gap-3.5 px-4 py-3 text-left transition-colors hover:bg-[#F5F5F7]/70"
        >
          <span className="inline-flex size-9 shrink-0 items-center justify-center rounded-xl bg-[#FF9500]/12 text-[#B25000]">
            <KeyRound className="size-4.5" strokeWidth={1.75} />
          </span>
          <span className="min-w-0 flex-1">
            <span className="block text-sm font-semibold text-[#1D1D1F]">Change password</span>
            <span className="block text-xs text-[#6E6E73]">Update your staff password</span>
          </span>
          <ChevronRight className="size-4 shrink-0 text-[#8E8E93]" strokeWidth={1.75} />
        </Link>

        {isAdmin && (
          <Link
            to="/admin"
            className="flex min-h-[56px] w-full items-center gap-3.5 px-4 py-3 text-left transition-colors hover:bg-[#F5F5F7]/70"
          >
            <span className="inline-flex size-9 shrink-0 items-center justify-center rounded-xl bg-[#AF52DE]/12 text-[#8944AB]">
              <ShieldHalf className="size-4.5" strokeWidth={1.75} />
            </span>
            <span className="min-w-0 flex-1">
              <span className="block text-sm font-semibold text-[#1D1D1F]">Admin panel</span>
              <span className="block text-xs text-[#6E6E73]">Network-wide controls</span>
            </span>
            <ChevronRight className="size-4 shrink-0 text-[#8E8E93]" strokeWidth={1.75} />
          </Link>
        )}
      </AppleInsetList>

      <div className="flex flex-col gap-3 sm:flex-row">
        <Button
          asChild
          variant="outline"
          size="lg"
          className="min-h-[44px] w-full rounded-full border-[#E5E5EA] bg-white px-5 text-sm font-semibold text-[#1D1D1F] sm:w-auto gap-2"
        >
          <Link to="/">
            <Store className="size-4" strokeWidth={1.75} />
            Customer app
          </Link>
        </Button>
        <Button
          variant="outline"
          size="lg"
          className="min-h-[44px] w-full rounded-full border-[#E5E5EA] bg-white px-5 text-sm font-semibold text-[#FF3B30] hover:bg-[#FF3B30]/5 sm:w-auto"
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
