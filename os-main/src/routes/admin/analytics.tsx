import { createFileRoute } from "@tanstack/react-router";
import { FileText, IndianRupee, TrendingUp, Users } from "lucide-react";
import { motion } from "motion/react";

import { AdminHeader, StatCard } from "@/components/shell/admin-shell";
import { useAdmin } from "@/lib/admin/store";
import { formatINR } from "@/lib/print/pricing";

const title = "Network analytics — SkipPrint admin";
const description =
  "Track job volume, revenue per job, city-level demand and growth trends across every print shop running on the SkipPrint platform.";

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
  const { shops, totals, monthlySeries } = useAdmin();

  const totalJobs = monthlySeries.reduce((n, p) => n + p.jobs, 0);
  const totalRevenue = monthlySeries.reduce((n, p) => n + p.revenue, 0);
  const revenuePerJob = totalJobs > 0 ? totalRevenue / totalJobs : 0;
  const maxJobs = Math.max(...monthlySeries.map((p) => p.jobs), 1);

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

      <section className="mt-7 apple-card p-5">
        <h2 className="text-[11px] font-semibold uppercase tracking-[0.06em] text-[#8E8E93]">
          Job volume by month
        </h2>
        <div className="mt-5 space-y-3">
          {monthlySeries.map((point, i) => (
            <div key={point.month} className="flex items-center gap-3">
              <span className="w-10 text-xs font-semibold text-[#6E6E73]">{point.month}</span>
              <div className="h-7 flex-1 overflow-hidden rounded-full bg-[#F5F5F7]">
                <motion.div
                  initial={{ width: 0 }}
                  animate={{ width: `${(point.jobs / maxJobs) * 100}%` }}
                  transition={{ delay: i * 0.06, type: "spring", stiffness: 120, damping: 20 }}
                  className="flex h-full items-center justify-end rounded-full bg-[#007AFF] pr-3"
                >
                  <span className="text-[11px] font-semibold tabular-nums text-white">
                    {point.jobs.toLocaleString("en-IN")}
                  </span>
                </motion.div>
              </div>
              <span className="w-24 text-right text-xs font-semibold tabular-nums text-[#1D1D1F]">
                {formatINR(point.revenue)}
              </span>
            </div>
          ))}
        </div>
      </section>

      <section className="mt-4 apple-card p-5">
        <h2 className="text-[11px] font-semibold uppercase tracking-[0.06em] text-[#8E8E93]">
          Revenue by city (this month)
        </h2>
        <div className="mt-5 space-y-3">
          {byCity.map(([city, revenue], i) => (
            <div key={city} className="flex items-center gap-3">
              <span className="w-24 truncate text-xs font-semibold text-[#1D1D1F]">{city}</span>
              <div className="h-6 flex-1 overflow-hidden rounded-full bg-[#F5F5F7]">
                <motion.div
                  initial={{ width: 0 }}
                  animate={{ width: `${(revenue / maxCity) * 100}%` }}
                  transition={{ delay: i * 0.06, type: "spring", stiffness: 120, damping: 20 }}
                  className="h-full rounded-full bg-[#007AFF]"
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
