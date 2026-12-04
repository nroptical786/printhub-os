import { createFileRoute, Link } from "@tanstack/react-router";
import { BarChart3, IndianRupee, Printer, Store, TrendingUp } from "lucide-react";
import { motion } from "motion/react";

import { AdminHeader, StatCard } from "@/components/shell/admin-shell";
import { useAdmin } from "@/lib/admin/store";
import { planLabel, stateLabel } from "@/lib/admin/types";
import { formatINR } from "@/lib/print/pricing";
import { cn } from "@/lib/utils";

const title = "Network overview — SkipPrint admin";
const description =
  "Monitor every connected print shop: MRR, live job volume, printer fleet health and month-on-month revenue growth across the SkipPrint network.";

export const Route = createFileRoute("/admin/")({
  head: () => ({
    meta: [
      { title },
      { name: "description", content: description },
      { property: "og:title", content: title },
      { property: "og:description", content: description },
    ],
  }),
  component: AdminOverview,
});

const stateStyles: Record<string, string> = {
  active: "bg-success-soft text-success",
  trial: "bg-primary-soft text-primary",
  suspended: "bg-destructive/10 text-destructive",
};

function AdminOverview() {
  const { shops, totals, monthlySeries } = useAdmin();
  const max = Math.max(...monthlySeries.map((p) => p.revenue), 1);
  const lastRev = monthlySeries[monthlySeries.length - 1]?.revenue ?? 0;
  const prevRev = monthlySeries.length >= 2 ? (monthlySeries[monthlySeries.length - 2]?.revenue ?? 0) : 0;
  const growth = prevRev > 0 ? ((lastRev - prevRev) / prevRev) * 100 : 0;

  const top = [...shops].sort((a, b) => b.revenueMonth - a.revenueMonth).slice(0, 4);

  return (
    <div className="mx-auto w-full max-w-6xl px-4 pt-6 md:px-8 md:pt-10">
      <AdminHeader
        title="Network overview"
        subtitle="Every shop running on SkipPrint, in one place"
      />

      <div className="mt-6 grid grid-cols-2 gap-3 lg:grid-cols-4">
        <StatCard label="Connected shops" value={String(totals.shops)} icon={Store} />
        <StatCard
          label="Monthly recurring"
          value={formatINR(totals.mrr)}
          icon={IndianRupee}
          delay={0.05}
        />
        <StatCard
          label="Jobs today"
          value={String(totals.jobsToday)}
          icon={BarChart3}
          delay={0.1}
        />
        <StatCard
          label="Printers deployed"
          value={String(totals.printers)}
          icon={Printer}
          delay={0.15}
        />
      </div>

      <section className="mt-7 grid gap-4 lg:grid-cols-[1.4fr_1fr]">
        <div className="apple-card p-5">
          <div className="flex items-end justify-between">
            <div>
              <h2 className="text-[11px] font-semibold uppercase tracking-[0.06em] text-[#8E8E93]">
                Network revenue
              </h2>
              <p className="mt-1 text-2xl font-bold tracking-tight tabular-nums text-[#1D1D1F]">
                {formatINR(lastRev)}
              </p>
            </div>
            <span className="flex items-center gap-1 rounded-full bg-[#34C759]/12 px-3 py-1 text-xs font-semibold text-[#248A3D]">
              <TrendingUp className="size-3.5" strokeWidth={2} /> {growth.toFixed(1)}%
            </span>
          </div>

          <div className="mt-6 flex h-44 items-end gap-3">
            {monthlySeries.map((point, i) => (
              <div
                key={point.month}
                className="flex h-full flex-1 flex-col items-center justify-end gap-2"
              >
                <motion.div
                  initial={{ scaleY: 0 }}
                  animate={{ scaleY: 1 }}
                  transition={{ delay: i * 0.06, type: "spring", stiffness: 120, damping: 18 }}
                  style={{ height: `${(point.revenue / max) * 100}%`, transformOrigin: "bottom" }}
                  className="w-full rounded-t-xl rounded-b-md bg-[#007AFF]"
                  title={`${point.month}: ${formatINR(point.revenue)}`}
                />
                <span className="text-[11px] font-medium text-[#6E6E73]">
                  {point.month}
                </span>
              </div>
            ))}
          </div>
        </div>

        <div className="apple-card p-5">
          <h2 className="text-[11px] font-semibold uppercase tracking-[0.06em] text-[#8E8E93]">
            Top shops this month
          </h2>
          <div className="mt-4 space-y-2.5">
            {top.map((shop) => (
              <div key={shop.id} className="flex items-center gap-3 rounded-2xl bg-[#F5F5F7] p-3">
                <span className="flex size-9 items-center justify-center rounded-xl bg-[#007AFF]/10 text-xs font-bold text-[#007AFF]">
                  {shop.city.slice(0, 2).toUpperCase()}
                </span>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-semibold text-[#1D1D1F]">{shop.name}</p>
                  <p className="text-xs text-[#6E6E73]">
                    {planLabel[shop.plan]} · {stateLabel[shop.state]}
                  </p>
                </div>
                <span className="text-sm font-bold tabular-nums text-[#1D1D1F]">{formatINR(shop.revenueMonth)}</span>
              </div>
            ))}
          </div>
          <Link
            to="/admin/shops"
            className="mt-4 block rounded-full bg-[#007AFF]/10 px-4 py-2.5 text-center text-xs font-semibold text-[#007AFF] hover:bg-[#007AFF]/15"
          >
            Manage all shops
          </Link>
        </div>
      </section>

      <section className="mt-7">
        <h2 className="mb-3 text-[11px] font-semibold uppercase tracking-[0.06em] text-[#8E8E93]">
          Shop health
        </h2>
        <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
          {shops.map((shop) => (
            <div key={shop.id} className="apple-card p-4">
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <p className="truncate text-sm font-bold">{shop.name}</p>
                  <p className="text-xs text-muted-foreground">
                    {shop.city} · PIN {shop.pin}
                  </p>
                </div>
                <span
                  className={cn(
                    "rounded-full px-2.5 py-1 text-[11px] font-bold",
                    stateStyles[shop.state],
                  )}
                >
                  {stateLabel[shop.state]}
                </span>
              </div>
              <div className="mt-3 grid grid-cols-3 gap-2 text-center">
                <div className="rounded-2xl bg-card/70 py-2">
                  <p className="text-sm font-bold">{shop.jobsToday}</p>
                  <p className="text-[11px] text-muted-foreground">Jobs</p>
                </div>
                <div className="rounded-2xl bg-card/70 py-2">
                  <p className="text-sm font-bold">{shop.printers}</p>
                  <p className="text-[11px] text-muted-foreground">Printers</p>
                </div>
                <div className="rounded-2xl bg-card/70 py-2">
                  <p className="text-sm font-bold">{planLabel[shop.plan]}</p>
                  <p className="text-[11px] text-muted-foreground">Plan</p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
