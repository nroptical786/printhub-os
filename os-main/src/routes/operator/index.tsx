import { createFileRoute, Link } from "@tanstack/react-router";
import {
  AlertTriangle,
  Bell,
  CheckCircle2,
  Clock,
  IndianRupee,
  ListChecks,
} from "lucide-react";

import { JobCard } from "@/components/operator/job-card";
import { OperatorHeader } from "@/components/shell/operator-shell";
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
    {
      label: "Today's jobs",
      value: String(todays.length),
      icon: ListChecks,
      iconTone: "bg-[#007AFF]/12 text-[#007AFF]",
    },
    {
      label: "Pending",
      value: String(pending.length),
      icon: Clock,
      iconTone: "bg-[#FF9500]/14 text-[#FF9500]",
    },
    {
      label: "Completed today",
      value: String(completed.length),
      icon: CheckCircle2,
      iconTone: "bg-[#34C759]/14 text-[#248A3D]",
    },
    {
      label: "Today's revenue",
      value: formatINR(revenue),
      icon: IndianRupee,
      iconTone: "bg-[#5856D6]/12 text-[#5856D6]",
    },
  ];

  const notifications = [
    ...(unpaid > 0
      ? [
          {
            id: "unpaid",
            text: `${unpaid} job${unpaid > 1 ? "s" : ""} awaiting payment`,
            tone: "info" as const,
          },
        ]
      : []),
    ...lowSupplies.map((p) => ({
      id: `low-${p.id}`,
      text: `${p.name} is low on ${p.tonerLevel < 20 ? `toner (${p.tonerLevel}%)` : `paper (${p.paperLevel}%)`}`,
      tone: "warning" as const,
    })),
    ...offline.map((p) => ({
      id: `off-${p.id}`,
      text: `${p.name} is offline`,
      tone: "warning" as const,
    })),
  ];

  return (
    <div className="mx-auto w-full max-w-6xl px-4 pt-5 md:px-8 md:pt-8">
      <OperatorHeader
        title="Today at the counter"
        subtitle="Live queue, revenue and printer health"
        showToolbar
      />

      {/* 4-up KPI Summary Strip */}
      <div className="mt-6 grid grid-cols-2 gap-3 lg:grid-cols-4">
        {loading
          ? Array.from({ length: 4 }).map((_, i) => (
              <Skeleton key={i} className="h-[108px] rounded-[20px]" />
            ))
          : stats.map(({ label, value, icon: Icon, iconTone }) => (
              <div key={label} className="apple-card p-4 md:p-5">
                <span
                  className={cn(
                    "inline-flex size-9 items-center justify-center rounded-xl",
                    iconTone,
                  )}
                >
                  <Icon className="size-4.5" strokeWidth={2.1} />
                </span>
                <p className="tabular-nums mt-3 text-2xl font-bold tracking-tight text-[#1D1D1F]">
                  {value}
                </p>
                <p className="text-xs font-medium text-[#6E6E73]">{label}</p>
              </div>
            ))}
      </div>

      {/* Asymmetric 62/38 Two-Column Operational Workspace */}
      <div className="mt-6 grid gap-5 lg:grid-cols-[1.62fr_1fr] lg:items-start">
        {/* Left Primary Column: LIVE QUEUE */}
        <section aria-label="Live queue">
          <div className="mb-3 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <h2 className="text-xs font-bold uppercase tracking-wider text-[#8E8E93]">
                Live Queue
              </h2>
              <span className="tabular-nums rounded-full bg-[#007AFF]/12 px-2 py-0.5 text-[11px] font-bold text-[#007AFF]">
                {pending.length}
              </span>
            </div>
            <Link
              to="/operator/jobs"
              className="text-xs font-semibold text-[#007AFF] hover:underline"
            >
              View all jobs
            </Link>
          </div>

          <div className="space-y-3">
            {loading ? (
              <Skeleton className="h-44 rounded-[20px]" />
            ) : pending.length === 0 ? (
              <div className="apple-card p-8 text-center">
                <p className="text-sm font-semibold text-[#1D1D1F]">All caught up</p>
                <p className="mt-1 text-xs text-[#6E6E73]">
                  New customer print uploads appear here instantly.
                </p>
              </div>
            ) : (
              pending.slice(0, 5).map((job) => <JobCard key={job.id} job={job} />)
            )}
          </div>
        </section>

        {/* Right Secondary Column: PRINTER STATUS + NOTIFICATIONS */}
        <aside className="space-y-5">
          {/* Printer Status: Apple Inset Grouped List */}
          <section>
            <div className="mb-3 flex items-center justify-between">
              <h2 className="text-xs font-bold uppercase tracking-wider text-[#8E8E93]">
                Printer Status
              </h2>
              <Link
                to="/operator/printers"
                className="text-xs font-semibold text-[#007AFF] hover:underline"
              >
                Manage
              </Link>
            </div>

            <div className="apple-card divide-y divide-[#E5E5EA] overflow-hidden">
              {printers.length === 0 ? (
                <div className="p-5 text-xs text-[#6E6E73]">
                  No printers added yet.{" "}
                  <Link to="/operator/printers" className="font-semibold text-[#007AFF]">
                    Add one
                  </Link>
                  .
                </div>
              ) : (
                printers.map((p) => {
                  const lowToner = p.tonerLevel < 20;
                  const lowPaper = p.paperLevel < 20;
                  return (
                    <div key={p.id} className="p-4">
                      <div className="flex items-center justify-between gap-2">
                        <p className="truncate text-[14px] font-semibold text-[#1D1D1F]">
                          {p.name}
                        </p>
                        <span
                          className={cn(
                            "shrink-0 rounded-full px-2.5 py-0.5 text-[11px] font-semibold capitalize",
                            p.state === "offline"
                              ? "bg-[#F2F2F7] text-[#8E8E93]"
                              : p.state === "error"
                                ? "bg-[#FF3B30]/12 text-[#FF3B30]"
                                : "bg-[#34C759]/14 text-[#248A3D]",
                          )}
                        >
                          {p.state}
                        </span>
                      </div>

                      {/* Subtle Paper & Toner Bars */}
                      <div className="mt-3 grid grid-cols-2 gap-3 text-[11px]">
                        <div>
                          <div className="flex items-center justify-between">
                            <span className="text-[#6E6E73]">Paper</span>
                            <span
                              className={cn(
                                "tabular-nums font-semibold",
                                lowPaper ? "text-[#FF9500]" : "text-[#1D1D1F]",
                              )}
                            >
                              {p.paperLevel}%
                            </span>
                          </div>
                          <div className="mt-1 h-1.5 overflow-hidden rounded-full bg-[#F2F2F7]">
                            <div
                              className={cn(
                                "h-full rounded-full",
                                lowPaper ? "bg-[#FF9500]" : "bg-[#007AFF]",
                              )}
                              style={{ width: `${Math.min(100, Math.max(0, p.paperLevel))}%` }}
                            />
                          </div>
                        </div>

                        <div>
                          <div className="flex items-center justify-between">
                            <span className="text-[#6E6E73]">Toner</span>
                            <span
                              className={cn(
                                "tabular-nums font-semibold",
                                lowToner ? "text-[#FF9500]" : "text-[#1D1D1F]",
                              )}
                            >
                              {p.tonerLevel}%
                            </span>
                          </div>
                          <div className="mt-1 h-1.5 overflow-hidden rounded-full bg-[#F2F2F7]">
                            <div
                              className={cn(
                                "h-full rounded-full",
                                lowToner ? "bg-[#FF9500]" : "bg-[#34C759]",
                              )}
                              style={{ width: `${Math.min(100, Math.max(0, p.tonerLevel))}%` }}
                            />
                          </div>
                        </div>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </section>

          {/* Notifications */}
          <section>
            <h2 className="mb-3 text-xs font-bold uppercase tracking-wider text-[#8E8E93]">
              Notifications
            </h2>
            <div className="apple-card divide-y divide-[#E5E5EA] overflow-hidden">
              {notifications.length === 0 ? (
                <p className="p-4 text-xs text-[#6E6E73]">All clear. Nothing needs attention.</p>
              ) : (
                notifications.map((n) => (
                  <div key={n.id} className="flex items-center gap-3 p-3.5">
                    <span
                      className={cn(
                        "flex size-8 shrink-0 items-center justify-center rounded-xl",
                        n.tone === "warning"
                          ? "bg-[#FF9500]/14 text-[#FF9500]"
                          : "bg-[#007AFF]/12 text-[#007AFF]",
                      )}
                    >
                      {n.tone === "warning" ? (
                        <AlertTriangle className="size-4" />
                      ) : (
                        <Bell className="size-4" />
                      )}
                    </span>
                    <p className="text-xs font-semibold text-[#1D1D1F]">{n.text}</p>
                  </div>
                ))
              )}
            </div>
          </section>

          {/* Recent Activity */}
          <section>
            <h2 className="mb-3 text-xs font-bold uppercase tracking-wider text-[#8E8E93]">
              Recent Activity
            </h2>
            <div className="apple-card divide-y divide-[#E5E5EA] overflow-hidden">
              {jobs.length === 0 ? (
                <p className="p-4 text-xs text-[#6E6E73]">Nothing yet today.</p>
              ) : (
                jobs.slice(0, 5).map((j) => (
                  <div key={j.id} className="flex items-center justify-between gap-3 px-4 py-3 text-xs">
                    <span className="truncate font-semibold text-[#1D1D1F]">
                      {j.token} · {j.customerName}
                    </span>
                    <span className="tabular-nums shrink-0 text-[#6E6E73]">
                      {statusLabel[j.status]} · {timeAgo(j.createdAt)}
                    </span>
                  </div>
                ))
              )}
            </div>
          </section>
        </aside>
      </div>
    </div>
  );
}
