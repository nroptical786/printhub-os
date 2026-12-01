import { createFileRoute } from "@tanstack/react-router";
import { Check, IndianRupee } from "lucide-react";
import { motion } from "motion/react";

import { AdminHeader } from "@/components/shell/admin-shell";
import { useAdmin } from "@/lib/admin/store";
import { planLabel, plans, stateLabel } from "@/lib/admin/types";
import { formatINR } from "@/lib/print/pricing";
import { cn } from "@/lib/utils";

const title = "Subscriptions & plans — Shop OS admin";
const description =
  "Review Shop OS subscription tiers, per-plan pricing and which shops sit on each plan, with renewal dates and monthly recurring revenue.";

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
                "rounded-4xl p-6 shadow-soft",
                featured ? "gradient-primary text-primary-foreground shadow-glow" : "glass",
              )}
            >
              <div className="flex items-center justify-between">
                <h2 className="text-lg font-extrabold">{plan.name}</h2>
                <span
                  className={cn(
                    "rounded-full px-2.5 py-1 text-[11px] font-bold",
                    featured ? "bg-primary-foreground/20" : "bg-primary-soft text-primary",
                  )}
                >
                  {count} {count === 1 ? "shop" : "shops"}
                </span>
              </div>
              <p className="mt-4 flex items-end gap-1">
                <span className="text-3xl font-extrabold tracking-tight">
                  {formatINR(plan.pricePerMonth)}
                </span>
                <span
                  className={cn(
                    "pb-1 text-xs font-semibold",
                    featured ? "text-primary-foreground/80" : "text-muted-foreground",
                  )}
                >
                  /month
                </span>
              </p>
              <p
                className={cn(
                  "mt-1 text-xs font-medium",
                  featured ? "text-primary-foreground/80" : "text-muted-foreground",
                )}
              >
                {plan.jobLimit}
              </p>
              <ul className="mt-5 space-y-2">
                {plan.features.map((f) => (
                  <li key={f} className="flex items-center gap-2 text-sm font-medium">
                    <Check className="size-4 shrink-0" strokeWidth={3} />
                    {f}
                  </li>
                ))}
              </ul>
            </motion.div>
          );
        })}
      </div>

      <section className="mt-8">
        <h2 className="mb-3 text-sm font-bold uppercase tracking-wider text-muted-foreground">
          Renewal schedule
        </h2>
        <div className="glass overflow-hidden rounded-4xl shadow-soft">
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
