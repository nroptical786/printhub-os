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
  Search,
  Sparkles,
} from "lucide-react";
import { toast } from "sonner";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useDemo } from "@/demo/store";
import { useAuth } from "@/lib/auth";
import { formatINR } from "@/lib/print/pricing";

export const Route = createFileRoute("/staff/")({
  head: () => ({
    meta: [
      { title: "Staff Dashboard — Shop OS" },
      { name: "description", content: "Staff counter overview, live queue, and authorized tools." },
    ],
  }),
  component: StaffOverviewPage,
});

  function StaffOverviewPage() {
    const { demoUser, hasPermission } = useAuth();
    const { state, scopedJobs, advanceJob, markJobPaid, retryFailedJob, markNotificationRead } = useDemo();
    const [query, setQuery] = useState("");

    const pending = scopedJobs.filter((j) =>
      ["queued", "accepted", "preparing"].includes(j.status),
    );
    const printing = scopedJobs.filter((j) => j.status === "printing");
    const completed = scopedJobs.filter((j) => j.status === "completed");
    const failed = scopedJobs.filter((j) => j.status === "failed");

    const notifications = state.notifications.filter(
      (n) => n.role === "staff" && (!n.shopId || n.shopId === demoUser?.shopId),
    );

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
                  <p className="text-xs font-bold uppercase tracking-wider text-primary">
                    {demoUser?.shopName || "Assigned Print Shop"}
                  </p>
                  <h1 className="mt-1 text-2xl font-extrabold tracking-tight md:text-3xl">
                    Counter Terminal
                  </h1>
                    <p className="mt-1 text-sm text-muted-foreground">
                      Welcome, {demoUser?.name || "Staff"} · Process today&apos;s print jobs cleanly.
                    </p>
                  </div>
                    <Button asChild variant="hero" size="sm" className="rounded-2xl gap-1.5">
                      <Link to="/staff/tools">
                        <Sparkles className="size-4" /> Open Shop Tools
                      </Link>
            </Button>
          </header>

                {/* Metrics */}
                <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
                  <div className="surface-card p-5">
                    <div className="flex items-center justify-between text-xs font-semibold text-muted-foreground">
                      <span>Pending</span>
                      <Clock className="size-4 text-amber-500" />
                    </div>
                    <p className="mt-2 text-2xl font-extrabold">{pending.length}</p>
                  </div>
                      <div className="surface-card p-5">
                        <div className="flex items-center justify-between text-xs font-semibold text-muted-foreground">
                          <span>In Progress</span>
                          <Printer className="size-4 text-primary" />
                        </div>
                        <p className="mt-2 text-2xl font-extrabold">{printing.length}</p>
                      </div>
                          <div className="surface-card p-5">
                            <div className="flex items-center justify-between text-xs font-semibold text-muted-foreground">
                              <span>Completed</span>
                              <CheckCircle2 className="size-4 text-success" />
                            </div>
                            <p className="mt-2 text-2xl font-extrabold">{completed.length}</p>
                          </div>
                              <div className="surface-card p-5">
                                <div className="flex items-center justify-between text-xs font-semibold text-muted-foreground">
                                  <span>Needs Retry</span>
                                  <AlertTriangle className="size-4 text-destructive" />
                                </div>
                                <p className="mt-2 text-2xl font-extrabold">{failed.length}</p>
                              </div>
                            </div>

                                    <div className="grid gap-6 lg:grid-cols-[1.6fr_1fr]">
                                      {/* Active Queue */}
                                      <section className="surface-card p-5 space-y-4">
                                        <div className="flex flex-wrap items-center justify-between gap-2">
                                          <h2 className="text-base font-extrabold">Active Print Queue</h2>
                                          <Link to="/staff/queue" className="text-xs font-bold text-primary hover:underline">
                                            Full Queue →
                                          </Link>
                                        </div>

                                        <div className="relative">
                                          <Search className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
                                          <Input
                                            value={query}
                                            onChange={(e) => setQuery(e.target.value)}
                                            placeholder="Search token (e.g. B3N9), job #, or customer..."
                                            className="h-11 rounded-2xl pl-10"
                                          />
                                        </div>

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
                                                              {job.colorMode === "color" ? "Color" : "B&W"}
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
                                                                markJobPaid(job.id);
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
                                                              retryFailedJob(job.id);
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
                                      </section>

                                              {/* Notifications & Quick Links */}
                                              <section className="space-y-4">
                                                <div className="surface-card p-5 space-y-3">
                                                  <h2 className="text-sm font-extrabold uppercase tracking-wider text-muted-foreground flex items-center gap-2">
                                                    <Bell className="size-4 text-primary" /> Counter Alerts
                                                  </h2>
                                                  {notifications.length === 0 ? (
                                                    <p className="text-xs text-muted-foreground">All caught up.</p>
                                                  ) : (
                                                    <div className="space-y-2">
                                                      {notifications.map((n) => (
                                                        <button
                                                          key={n.id}
                                                          type="button"
                                                          onClick={() => markNotificationRead(n.id)}
                                                          className="w-full rounded-2xl border border-border/70 bg-background/60 p-3 text-left transition-colors hover:bg-muted/60"
                                                        >
                                                          <div className="flex items-center justify-between gap-2">
                                                            <p className="text-xs font-bold text-foreground">{n.title}</p>
                                                            {!n.read && <span className="size-2 rounded-full bg-primary" />}
                                                          </div>
                                                          <p className="mt-0.5 text-[11px] text-muted-foreground">{n.body}</p>
                                                        </button>
                                                      ))}
                                                    </div>
            )}
                                            </div>
                                        </section>
                                      </div>
                                    </div>
                                    );
}
