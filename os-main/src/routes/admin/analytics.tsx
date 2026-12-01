import { createFileRoute } from "@tanstack/react-router";
import { FileText, IndianRupee, TrendingUp, Users } from "lucide-react";
import { motion } from "motion/react";

import { AdminHeader, StatCard } from "@/components/shell/admin-shell";
import { revenueSeries, useAdmin } from "@/lib/admin/store";
import { formatINR } from "@/lib/print/pricing";

const title = "Network analytics — Shop OS admin";
const description =
  "Track job volume, revenue per job, city-level demand and growth trends across every print shop running on the Shop OS platform.";

export const Route = createFileRoute("/admin/analytics")({
  head: () => ({
    meta: [
      { title },
      { name: "description", content: description },
      { property: "og:title", content: title },
      { property: "og:description", content: description },
    ],
  }),
  component: AdminAnalytics,
});

function AdminAnalytics() {
  const { shops, totals } = useAdmin();

  const totalJobs = revenueSeries.reduce((n, p) => n + p.jobs, 0);
  const totalRevenue = revenueSeries.reduce((n, p) => n + p.revenue, 0);
  const revenuePerJob = totalRevenue / totalJobs;
  const maxJobs = Math.max(...revenueSeries.map((p) => p.jobs));

  const byCity = Object.entries(
    shops.reduce<Record<string, number>>((acc, shop) => {
      acc[shop.city] = (acc[shop.city] ?? 0) + shop.revenueMonth;
      return acc;
    }, {}),
  ).sort((a, b) => b[1] - a[1]);
  const maxCity = Math.max(...byCity.map(([, v]) => v), 1);

  return (
    <div className="mx-auto w-full max-w-6xl px-4 pt-6 md:px-8 md:pt-10">
      <AdminHeader title="Analytics" subtitle="Last six months across the network" />

      <div className="mt-6 grid grid-cols-2 gap-3 lg:grid-cols-4">
        <StatCard label="Jobs printed" value={totalJobs.toLocaleString("en-IN")} icon={FileText} />
        <StatCard
          label="Revenue (6 mo)"
          value={formatINR(totalRevenue)}
          icon={IndianRupee}
          delay={0.05}
        />
        <StatCard
          label="Avg per job"
          value={formatINR(revenuePerJob)}
          icon={TrendingUp}
          delay={0.1}
        />
        <StatCard label="Active shops" value={String(totals.active)} icon={Users} delay={0.15} />
      </div>

      <section className="mt-8 glass rounded-4xl p-5 shadow-soft">
        <h2 className="text-sm font-bold uppercase tracking-wider text-muted-foreground">
          Job volume by month
        </h2>
        <div className="mt-6 space-y-3">
          {revenueSeries.map((point, i) => (
            <div key={point.month} className="flex items-center gap-3">
              <span className="w-10 text-xs font-bold text-muted-foreground">{point.month}</span>
              <div className="h-8 flex-1 overflow-hidden rounded-2xl bg-primary-soft">
                <motion.div
                  initial={{ width: 0 }}
                  animate={{ width: `${(point.jobs / maxJobs) * 100}%` }}
                  transition={{ delay: i * 0.06, type: "spring", stiffness: 120, damping: 20 }}
                  className="gradient-primary flex h-full items-center justify-end rounded-2xl pr-3"
                >
                  <span className="text-[11px] font-bold text-primary-foreground">
                    {point.jobs.toLocaleString("en-IN")}
                  </span>
                </motion.div>
              </div>
              <span className="w-24 text-right text-xs font-semibold">
                {formatINR(point.revenue)}
              </span>
            </div>
          ))}
        </div>
      </section>

      <section className="mt-4 glass rounded-4xl p-5 shadow-soft">
        <h2 className="text-sm font-bold uppercase tracking-wider text-muted-foreground">
          Revenue by city (this month)
        </h2>
        <div className="mt-6 space-y-3">
          {byCity.map(([city, revenue], i) => (
            <div key={city} className="flex items-center gap-3">
              <span className="w-24 truncate text-xs font-bold">{city}</span>
              <div className="h-6 flex-1 overflow-hidden rounded-2xl bg-primary-soft">
                <motion.div
                  initial={{ width: 0 }}
                  animate={{ width: `${(revenue / maxCity) * 100}%` }}
                  transition={{ delay: i * 0.06, type: "spring", stiffness: 120, damping: 20 }}
                  className="gradient-primary h-full rounded-2xl"
                />
              </div>
              <span className="w-24 text-right text-xs font-semibold">{formatINR(revenue)}</span>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
