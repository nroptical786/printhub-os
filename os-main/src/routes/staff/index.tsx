import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import {
  AlertTriangle,
  Bell,
  CheckCircle2,
  ChevronRight,
  Clock,
  FileText,
  Printer,
  RotateCcw,
  Sparkles,
} from "lucide-react";
import { toast } from "sonner";

import { AppleCard, AppleMetricTile, AppleSearchBar } from "@/components/apple-ui";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/lib/auth";
import { useOperator } from "@/lib/operator/store";
import { formatINR } from "@/lib/print/pricing";

export const Route = createFileRoute("/staff/")({
  head: () => ({
    meta: [
      { title: "Staff Dashboard — SkipPrint" },
      { name: "description", content: "Staff counter overview, live queue, and authorized tools." },
    ],
  }),
  component: StaffOverviewPage,
});

  function StaffOverviewPage() {
    const { user, demoUser, hasPermission } = useAuth();
    const { jobs: scopedJobs, advanceJob, markPaid, setJobStatus } = useOperator();
    const [query, setQuery] = useState("");

    const pending = scopedJobs.filter((j) =>
      ["received", "queued", "accepted", "preparing"].includes(j.status),
    );
    const printing = scopedJobs.filter((j) => j.status === "printing");
    const completed = scopedJobs.filter((j) => j.status === "completed");
    const failed = scopedJobs.filter((j) => j.status === "failed");

    const shopLabel = user?.shopName || demoUser?.shopName || "Assigned Print Shop";
    const staffName = user?.name || demoUser?.name || "Staff";

    const visibleJobs = scopedJobs
      .filter((j) => j.status !== "completed" && j.status !== "cancelled")
      .filter((j) => {
        const q = query.trim().toLowerCase();
        if (!q) return true;
        return (
          j.token.toLowerCase().includes(q) ||
          j.jobNumber.toLowerCase().includes(q) ||
          j.customerName.toLowerCase().includes(q) ||
          j.fileNames.join(" ").toLowerCase().includes(q)
        );
      });

    return (
          <div className="mx-auto w-full max-w-6xl px-4 pt-6 md:px-8 md:pt-10 space-y-6">
            <header className="flex flex-wrap items-end justify-between gap-3">
              <div>
                  <p className="text-[11px] font-semibold uppercase tracking-[0.06em] text-[#007AFF]">
                    {shopLabel}
                  </p>
                  <h1 className="mt-1 text-[28px] leading-tight font-bold tracking-tight text-[#1D1D1F] md:text-[32px]">
                    Counter Terminal
                  </h1>
                    <p className="mt-1 text-sm text-[#6E6E73]">
                      Welcome, {staffName} · Process today&apos;s print jobs cleanly.
                    </p>
                  </div>
                    <Button asChild size="sm" className="min-h-[40px] rounded-full bg-[#007AFF] px-4 text-xs font-semibold text-white hover:bg-[#0066CC] gap-1.5">
                      <Link to="/staff/tools">
                        <Sparkles className="size-3.5" strokeWidth={1.75} /> Open Shop Tools
                      </Link>
            </Button>
          </header>

                {/* Metrics (Compact Apple Health-style KPI Tiles) */}
                <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
                  <AppleMetricTile
                    label="Pending"
                    value={pending.length}
                    icon={Clock}
                    iconTone="bg-[#FF9500]/12 text-[#B25000]"
                  />
                  <AppleMetricTile
                    label="In Progress"
                    value={printing.length}
                    icon={Printer}
                    iconTone="bg-[#007AFF]/10 text-[#007AFF]"
                  />
                  <AppleMetricTile
                    label="Completed"
                    value={completed.length}
                    icon={CheckCircle2}
                    iconTone="bg-[#34C759]/12 text-[#248A3D]"
                  />
                  <AppleMetricTile
                    label="Needs Retry"
                    value={failed.length}
                    icon={AlertTriangle}
                    iconTone="bg-[#FF3B30]/10 text-[#FF3B30]"
                  />
                </div>

                                    <div className="grid gap-6 lg:grid-cols-[1.6fr_1fr]">
                                      {/* Active Queue */}
                                      <AppleCard padding="md" className="space-y-4">
                                        <div className="flex flex-wrap items-center justify-between gap-2">
                                          <h2 className="text-[15px] font-semibold text-[#1D1D1F]">Active Print Queue</h2>
                                          <Link to="/staff/queue" className="text-xs font-semibold text-[#007AFF] hover:underline">
                                            Full Queue →
                                          </Link>
                                        </div>

                                        <AppleSearchBar
                                          value={query}
                                          onChange={setQuery}
                                          placeholder="Search token (e.g. B3N9), job #, or customer..."
                                        />

                                        {!hasPermission("print_queue") ? (
                                          <div className="rounded-2xl border border-amber-500/30 bg-amber-500/10 p-4 text-xs text-amber-700">
                                            Print Queue permission is currently disabled by your Shop Admin.
                                          </div>
          ) : visibleJobs.length === 0 ? (
                                          <div className="rounded-3xl border border-dashed border-border py-10 text-center">
                                            <Printer className="mx-auto size-8 text-muted-foreground/50" />
                                            <p className="mt-2 text-sm font-semibold text-muted-foreground">No active jobs</p>
                                          </div>
                                          ) : (
                                          <div className="space-y-2.5">
                                            {visibleJobs.map((job) => (
                                              <div
                                                key={job.id}
                                                className="flex flex-col justify-between gap-3 rounded-3xl border border-border/80 bg-background/60 p-4 sm:flex-row sm:items-center"
                                              >
                                                          <div className="flex items-start gap-3">
                                                            <div className="flex size-11 shrink-0 flex-col items-center justify-center rounded-2xl bg-primary-soft text-primary">
                                                              <span className="text-[9px] font-bold uppercase">Token</span>
                                                              <span className="text-xs font-extrabold">{job.token}</span>
                                                            </div>
                                                            <div>
                                                              <div className="flex flex-wrap items-center gap-1.5">
                                                                <p className="text-sm font-bold text-foreground">{job.customerName}</p>
                                                                <Badge variant="secondary" className="capitalize text-[10px] font-bold">
                                                                  {job.status}
                                                                </Badge>
                                                                {!job.paid && (
                                                                  <Badge className="bg-amber-500/15 text-amber-700 border-none text-[10px] font-bold">
                                                                    Unpaid
                                                                  </Badge>
                        )}
                                                            </div>
                                                            <p className="mt-0.5 flex items-center gap-1.5 text-xs text-muted-foreground">
                                                              <FileText className="size-3.5" />
                                                              {job.fileNames.join(", ")} · {job.pages}p × {job.copies} ·{" "}
                                                              {job.color ? "Color" : "B&W"}
                                                            </p>
                                                          </div>
                                                      </div>

                                                        <div className="flex flex-wrap items-center gap-2 self-end sm:self-center">
                                                          <span className="text-sm font-extrabold mr-1">{formatINR(job.total)}</span>
                                                          {!job.paid && (
                                                            <Button
                                                              size="sm"
                                                              variant="outline"
                                                              className="h-8 rounded-xl text-xs"
                                                              onClick={() => {
                                                                markPaid(job.id);
                                                                toast.success(`Collected ${formatINR(job.total)}`);
                                                              }}
                                                            >
                                                              Collect Cash
                                                            </Button>
                    )}
                                                        {job.status === "failed" ? (
                                                          <Button
                                                            size="sm"
                                                            variant="hero"
                                                            className="h-8 rounded-xl text-xs gap-1"
                                                            onClick={() => {
                                                              setJobStatus(job.id, "queued");
                                                              toast.success(`Job ${job.token} re-queued`);
                                                            }}
                                                          >
                                                            <RotateCcw className="size-3.5" /> Retry
                                                          </Button>
                                                        ) : (
                                                          <Button
                                                            size="sm"
                                                            variant="hero"
                                                            className="h-8 rounded-xl text-xs gap-1"
                                                            onClick={() => {
                                                              advanceJob(job.id);
                                                              toast.success(`Advanced ${job.token}`);
                                                            }}
                                                          >
                                                            Next <ChevronRight className="size-3.5" />
                                                          </Button>
                                                        )}
                                                      </div>
                                                    </div>
              ))}
                                                  </div>
          )}
                                      </AppleCard>

                                              {/* Notifications & Quick Links */}
                                              <section className="space-y-4">
                                                <AppleCard padding="md" className="space-y-3">
                                                  <h2 className="text-[11px] font-semibold uppercase tracking-[0.06em] text-[#8E8E93] flex items-center gap-2">
                                                    <Bell className="size-4 text-[#007AFF]" strokeWidth={1.75} /> Counter Alerts
                                                  </h2>
                                                  {pending.length === 0 ? (
                                                    <p className="text-xs text-[#6E6E73]">All caught up.</p>
                                                  ) : (
                                                    <div className="space-y-2">
                                                      {pending.slice(0, 4).map((j) => (
                                                        <div
                                                          key={j.id}
                                                          className="w-full rounded-2xl border border-[#E5E5EA] bg-[#F5F5F7]/60 p-3 text-left"
                                                        >
                                                          <div className="flex items-center justify-between gap-2">
                                                            <p className="text-xs font-semibold text-[#1D1D1F]">
                                                              Token {j.token} · {j.customerName}
                                                            </p>
                                                            <span className="size-2 rounded-full bg-[#007AFF]" />
                                                          </div>
                                                          <p className="mt-0.5 text-[11px] text-[#6E6E73]">
                                                            {j.fileNames.join(", ")} · {formatINR(j.total)}
                                                          </p>
                                                        </div>
                                                      ))}
                                                    </div>
                                                  )}
                                                </AppleCard>
                                              </section>
                                      </div>
                                    </div>
                                    );
}
