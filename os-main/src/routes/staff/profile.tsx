import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { Check, Lock, LogOut, Store, UserCheck } from "lucide-react";
import { toast } from "sonner";

import { AppearanceControl } from "@/components/apple-ui/appearance-control";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { TOOL_PERMISSION_KEYS } from "@/demo/seed";
import { useAuth } from "@/lib/auth";

export const Route = createFileRoute("/staff/profile")({
  head: () => ({
    meta: [{ title: "Staff Profile — SkipPrint" }],
  }),
  component: StaffProfilePage,
});

function StaffProfilePage() {
  const { demoUser, hasPermission, signOut } = useAuth();
  const navigate = useNavigate();

  return (
    <div className="mx-auto w-full max-w-3xl px-4 pt-6 md:px-8 md:pt-10 space-y-6">
      <header className="apple-card flex flex-wrap items-center justify-between gap-4 p-5 md:p-6">
        <div className="flex items-center gap-4">
          <span className="inline-flex size-14 items-center justify-center rounded-2xl bg-[#007AFF]/10 text-[#007AFF]">
            <UserCheck className="size-7" strokeWidth={1.75} />
          </span>
          <div>
            <h1 className="text-xl font-bold tracking-tight text-[#1D1D1F]">{demoUser?.name || "Staff Member"}</h1>
            <p className="text-xs text-[#6E6E73]">{demoUser?.email}</p>
            <p className="mt-1 flex items-center gap-1.5 text-xs font-semibold text-[#007AFF]">
              <Store className="size-3.5" strokeWidth={1.75} /> {demoUser?.shopName || "PrintHub Central Express"}
            </p>
          </div>
        </div>
        <Button
          variant="outline"
          className="min-h-[40px] rounded-full border-[#E5E5EA] bg-white text-xs font-semibold text-[#FF3B30] hover:bg-[#FF3B30]/5 gap-1.5"
          onClick={async () => {
            await signOut();
            toast.success("Signed out");
            void navigate({ to: "/auth" });
          }}
        >
          <LogOut className="size-4" strokeWidth={1.75} /> Sign Out
        </Button>
      </header>

      <AppearanceControl />

      <section className="apple-card p-5 md:p-6 space-y-3">
        <h2 className="text-[15px] font-semibold text-[#1D1D1F]">Assigned Tool Permissions</h2>
        <p className="text-xs text-[#6E6E73]">
          Managed by your Shop Admin. Disabled tools are blocked across navigation and direct URLs.
        </p>
        <div className="grid gap-2.5 sm:grid-cols-2 pt-2">
          {TOOL_PERMISSION_KEYS.map((item) => {
            const ok = hasPermission(item.key);
            return (
              <div
                key={item.key}
                className="flex items-center justify-between rounded-2xl border border-[#E5E5EA] bg-[#F5F5F7]/50 px-4 py-3"
              >
                <div>
                  <p className="text-xs font-semibold text-[#1D1D1F]">{item.label}</p>
                  <p className="text-[11px] text-[#6E6E73]">{item.description}</p>
                </div>
                <Badge
                  variant="secondary"
                  className={
                    ok
                      ? "bg-success-soft text-success border-none gap-1 text-[10px]"
                      : "bg-muted text-muted-foreground border-none gap-1 text-[10px]"
                  }
                >
                  {ok ? <Check className="size-3" /> : <Lock className="size-3" />}
                  {ok ? "Enabled" : "Locked"}
                </Badge>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
