import { createFileRoute, Link } from "@tanstack/react-router";
import { motion } from "motion/react";
import {
  Activity,
  Bell,
  CheckCircle2,
  Clock,
  IndianRupee,
  ListChecks,
  Printer,
  Wrench,
} from "lucide-react";

import { JobCard } from "@/components/operator/job-card";
import { OperatorHeader } from "@/components/shell/operator-shell";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { formatINR } from "@/lib/print/pricing";
import { useOperator } from "@/lib/operator/store";
import { statusLabel } from "@/lib/operator/types";
import { cn } from "@/lib/utils";

const title = "Operator dashboard — Shop OS";
const description =
  "Live counter dashboard for print shops: today's jobs, pending and completed work, revenue, printer status and recent activity in one place.";

export const Route = createFileRoute("/operator/")({
  head: () => ({
    meta: [
      { title },
      { name: "description", content: description },
      { property: "og:title", content: title },
      { property: "og:description", content: description },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: OperatorDashboard,
});

function isToday(iso: string) {
  const d = new Date(iso);
  const now = new Date();
  return (
    d.getDate() === now.getDate() &&
    d.getMonth() === now.getMonth() &&
    d.getFullYear() === now.getFullYear()
  );
}

function timeAgo(iso: string) {
  const mins = Math.max(0, Math.round((Date.now() - new Date(iso).getTime()) / 60000));
  if (mins < 1) return "just now";
  if (mins < 60) return `${mins}m ago`;
  const h = Math.round(mins / 60);
  if (h < 24) return `${h}h ago`;
  return `${Math.round(h / 24)}d ago`;
}

function OperatorDashboard() {
  const { jobs, printers, loading } = useOperator();

  const todays = jobs.filter((j) => isToday(j.createdAt));
  const pending = jobs.filter((j) => j.status !== "completed");
  const completed = todays.filter((j) => j.status === "completed");
  const revenue = todays.filter((j) => j.paid).reduce((sum, j) => sum + j.total, 0);
  const unpaid = pending.filter((j) => !j.paid).length;
  const lowSupplies = printers.filter((p) => p.paperLevel < 20 || p.tonerLevel < 20);
  const offline = printers.filter((p) => p.state === "offline");

  const stats = [
    { label: "Today's jobs", value: String(todays.length), icon: ListChecks },
    { label: "Pending", value: String(pending.length), icon: Clock },
    { label: "Completed today", value: String(completed.length), icon: CheckCircle2 },
    { label: "Today's revenue", value: formatINR(revenue), icon: IndianRupee },
  ];

  const notifications = [
    ...(unpaid > 0
      ? [{ id: "unpaid", text: `${unpaid} job${unpaid > 1 ? "s" : ""} awaiting payment` }]
      : []),
    ...lowSupplies.map((p) => ({ id: `low-${p.id}`, text: `${p.name} is low on paper or toner` })),
    ...offline.map((p) => ({ id: `off-${p.id}`, text: `${p.name} is offline` })),
  ];

  const quickActions = [
    { to: "/operator/jobs", label: "Print Centre", icon: Printer },
    { to: "/operator/printers", label: "Printers", icon: Activity },
    { to: "/operator/tools", label: "Tools", icon: Wrench },
  ] as const;

  return (
    <div className="mx-auto w-full max-w-5xl px-4 pt-6 md:px-8 md:pt-10">
      <OperatorHeader
        title="Today at the counter"
        subtitle="Live queue, revenue and printer health"
      />

      <div className="mt-6 grid grid-cols-2 gap-3 lg:grid-cols-4">
        {loading
          ? Array.from({ length: 4 }).map((_, i) => (
              <Skeleton key={i} className="h-[104px] rounded-4xl" />
            ))
          : stats.map(({ label, value, icon: Icon }, i) => (
              <motion.div
                key={label}
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.06 }}
                className="glass rounded-4xl p-4 shadow-soft"
              >
                <Icon className="size-5 text-primary" />
                <p className="mt-3 text-xl font-extrabold tracking-tight md:text-2xl">{value}</p>
                <p className="text-xs font-semibold text-muted-foreground">{label}</p>
              </motion.div>
            ))}
      </div>

      <div className="mt-4 grid gap-3 lg:grid-cols-3">
        <section className="glass rounded-4xl p-5 shadow-soft lg:col-span-2">
          <h2 className="text-sm font-bold uppercase tracking-wider text-muted-foreground">
            Printer status
          </h2>
          <div className="mt-3 space-y-2">
            {printers.length === 0 ? (
              <p className="text-sm text-muted-foreground">
                No printers added yet.{" "}
                <Link to="/operator/printers" className="font-semibold text-primary">
                  Add one
                </Link>
                .
              </p>
            ) : (
              printers.map((p) => (
                <div
                  key={p.id}
                  className="flex items-center justify-between gap-3 rounded-3xl bg-card/70 px-4 py-3"
                >
                  <div className="min-w-0">
                    <p className="truncate text-sm font-bold">{p.name}</p>
                    <p className="text-xs text-muted-foreground">
                      Paper {p.paperLevel}% · Toner {p.tonerLevel}%
                    </p>
                  </div>
                  <Badge
                    className={cn(
                      "border-transparent capitalize",
                      p.state === "offline"
                        ? "bg-muted text-muted-foreground"
                        : p.state === "error"
                          ? "bg-destructive/15 text-destructive"
                          : "bg-emerald-500/15 text-emerald-600",
                    )}
                  >
                    {p.state}
                  </Badge>
                </div>
              ))
            )}
          </div>
        </section>

        <section className="glass rounded-4xl p-5 shadow-soft">
          <h2 className="flex items-center gap-2 text-sm font-bold uppercase tracking-wider text-muted-foreground">
            <Bell className="size-4" /> Notifications
          </h2>
          <div className="mt-3 space-y-2">
            {notifications.length === 0 ? (
              <p className="text-sm text-muted-foreground">All clear. Nothing needs attention.</p>
            ) : (
              notifications.map((n) => (
                <p
                  key={n.id}
                  className="rounded-3xl bg-primary-soft/60 px-4 py-3 text-xs font-semibold"
                >
                  {n.text}
                </p>
              ))
            )}
          </div>
        </section>
      </div>

      <div className="mt-4 grid gap-2 sm:grid-cols-3">
        {quickActions.map(({ to, label, icon: Icon }) => (
          <Link
            key={to}
            to={to}
            className="glass flex items-center gap-3 rounded-4xl px-5 py-4 text-sm font-bold shadow-soft transition-transform active:scale-[0.98]"
          >
            <Icon className="size-5 text-primary" /> {label}
          </Link>
        ))}
      </div>

      <h2 className="mt-9 text-sm font-bold uppercase tracking-wider text-muted-foreground">
        Live queue
      </h2>
      <div className="mt-3 space-y-3">
        {loading ? (
          <Skeleton className="h-40 rounded-4xl" />
        ) : pending.length === 0 ? (
          <p className="glass rounded-4xl p-6 text-sm text-muted-foreground">
            No active jobs. New customer uploads land here instantly.
          </p>
        ) : (
          pending.slice(0, 5).map((job) => <JobCard key={job.id} job={job} />)
        )}
      </div>

      <h2 className="mt-9 text-sm font-bold uppercase tracking-wider text-muted-foreground">
        Recent activity
      </h2>
      <div className="glass mt-3 space-y-2 rounded-4xl p-5 shadow-soft">
        {jobs.length === 0 ? (
          <p className="text-sm text-muted-foreground">Nothing yet today.</p>
        ) : (
          jobs.slice(0, 6).map((j) => (
            <div key={j.id} className="flex items-center justify-between gap-3 text-xs">
              <span className="truncate font-semibold">
                {j.token} · {j.customerName}
              </span>
              <span className="shrink-0 text-muted-foreground">
                {statusLabel[j.status]} · {timeAgo(j.createdAt)}
              </span>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
