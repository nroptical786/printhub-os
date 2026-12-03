import { createFileRoute } from "@tanstack/react-router";
import { Check, IndianRupee } from "lucide-react";
import { motion } from "motion/react";

import { AdminHeader } from "@/components/shell/admin-shell";
import { useAdmin } from "@/lib/admin/store";
import { planLabel, plans, stateLabel } from "@/lib/admin/types";
import { formatINR } from "@/lib/print/pricing";
import { cn } from "@/lib/utils";

const title = "Subscriptions & plans — SkipPrint admin";
const description =
  "Review SkipPrint subscription tiers, per-plan pricing and which shops sit on each plan, with renewal dates and monthly recurring revenue.";

export const Route = createFileRoute("/admin/subscriptions")({
  head: () => ({
    meta: [
      { title },
      { name: "description", content: description },
      { property: "og:title", content: title },
      { property: "og:description", content: description },
    ],
  }),
  component: AdminSubscriptions,
});

function AdminSubscriptions() {
  const { shops, totals } = useAdmin();

  return (
    <div className="mx-auto w-full max-w-6xl px-4 pt-6 md:px-8 md:pt-10">
      <AdminHeader
        title="Subscriptions"
        subtitle={`${formatINR(totals.mrr)} monthly recurring across ${totals.active} active shops`}
      />

      <div className="mt-6 grid gap-3 md:grid-cols-3">
        {plans.map((plan, i) => {
          const count = shops.filter((s) => s.plan === plan.tier).length;
          const featured = plan.tier === "growth";
          return (
            <motion.div
              key={plan.tier}
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.07, duration: 0.35 }}
              className={cn(
                "rounded-[24px] p-6",
                featured
                  ? "bg-[#1D1D1F] text-white shadow-[0_12px_36px_rgba(0,0,0,0.16)]"
                  : "apple-card",
              )}
            >
              <div className="flex items-center justify-between">
                <h2 className="text-lg font-bold">{plan.name}</h2>
                <span
                  className={cn(
                    "rounded-full px-2.5 py-1 text-[11px] font-semibold",
                    featured ? "bg-white/15 text-white" : "bg-[#007AFF]/10 text-[#007AFF]",
                  )}
                >
                  {count} {count === 1 ? "shop" : "shops"}
                </span>
              </div>
              <p className="mt-4 flex items-end gap-1">
                <span className="text-3xl font-bold tracking-tight tabular-nums">
                  {formatINR(plan.pricePerMonth)}
                </span>
                <span
                  className={cn(
                    "pb-1 text-xs font-medium",
                    featured ? "text-white/70" : "text-[#6E6E73]",
                  )}
                >
                  /month
                </span>
              </p>
              <p
                className={cn(
                  "mt-1 text-xs font-medium",
                  featured ? "text-white/70" : "text-[#6E6E73]",
                )}
              >
                {plan.jobLimit}
              </p>
              <ul className="mt-5 space-y-2">
                {plan.features.map((f) => (
                  <li key={f} className="flex items-center gap-2 text-sm font-medium">
                    <Check className={cn("size-4 shrink-0", featured ? "text-[#34C759]" : "text-[#007AFF]")} strokeWidth={2.5} />
                    {f}
                  </li>
                ))}
              </ul>
            </motion.div>
          );
        })}
      </div>

      <section className="mt-8">
        <h2 className="mb-3 text-[11px] font-semibold uppercase tracking-[0.06em] text-[#8E8E93]">
          Renewal schedule
        </h2>
        <div className="apple-card overflow-hidden">
          {[...shops]
            .sort((a, b) => a.renewsOn.localeCompare(b.renewsOn))
            .map((shop) => (
              <div
                key={shop.id}
                className="flex flex-wrap items-center gap-3 border-b border-border/60 p-4 last:border-0"
              >
                <IndianRupee className="size-4 text-primary" />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-bold">{shop.name}</p>
                  <p className="text-xs text-muted-foreground">
                    {planLabel[shop.plan]} · {stateLabel[shop.state]} · {shop.city}
                  </p>
                </div>
                <span className="text-xs font-semibold text-muted-foreground">
                  Renews{" "}
                  {new Date(shop.renewsOn).toLocaleDateString("en-IN", {
                    day: "numeric",
                    month: "short",
                    year: "numeric",
                  })}
                </span>
              </div>
            ))}
        </div>
      </section>
    </div>
  );
}
