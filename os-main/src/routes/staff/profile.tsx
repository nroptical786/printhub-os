import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { Check, Lock, LogOut, Store, UserCheck } from "lucide-react";
import { toast } from "sonner";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { TOOL_PERMISSION_KEYS } from "@/demo/seed";
import { useAuth } from "@/lib/auth";

export const Route = createFileRoute("/staff/profile")({
  head: () => ({
    meta: [{ title: "Staff Profile — Shop OS" }],
  }),
  component: StaffProfilePage,
});

function StaffProfilePage() {
  const { demoUser, hasPermission, signOut } = useAuth();
  const navigate = useNavigate();

  return (
    <div className="mx-auto w-full max-w-3xl px-4 pt-6 md:px-8 md:pt-10 space-y-6">
      <header className="surface-card flex flex-wrap items-center justify-between gap-4 p-6 shadow-float">
        <div className="flex items-center gap-4">
          <span className="inline-flex size-14 items-center justify-center rounded-3xl bg-primary-soft text-primary">
            <UserCheck className="size-7" />
          </span>
          <div>
            <h1 className="text-xl font-extrabold">{demoUser?.name || "Staff Member"}</h1>
            <p className="text-xs text-muted-foreground">{demoUser?.email}</p>
            <p className="mt-1 flex items-center gap-1.5 text-xs font-semibold text-primary">
              <Store className="size-3.5" /> {demoUser?.shopName || "PrintHub Central Express"}
            </p>
          </div>
        </div>
        <Button
          variant="outline"
          className="rounded-2xl text-destructive gap-1.5"
          onClick={async () => {
            await signOut();
            toast.success("Signed out");
            void navigate({ to: "/auth" });
          }}
        >
          <LogOut className="size-4" /> Sign Out
        </Button>
      </header>

      <section className="surface-card p-6 space-y-3">
        <h2 className="text-base font-extrabold">Assigned Tool Permissions</h2>
        <p className="text-xs text-muted-foreground">
          Managed by your Shop Admin. Disabled tools are blocked across navigation and direct URLs.
        </p>
        <div className="grid gap-2.5 sm:grid-cols-2 pt-2">
          {TOOL_PERMISSION_KEYS.map((item) => {
            const ok = hasPermission(item.key);
            return (
              <div
                key={item.key}
                className="flex items-center justify-between rounded-2xl border border-border/80 px-4 py-3"
              >
                <div>
                  <p className="text-xs font-bold">{item.label}</p>
                  <p className="text-[11px] text-muted-foreground">{item.description}</p>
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
