import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { CheckCheck, IndianRupee, Trash2, X } from "lucide-react";

import { JobCard } from "@/components/operator/job-card";
import { OperatorHeader } from "@/components/shell/operator-shell";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { useOperator } from "@/lib/operator/store";
import { statusFlow, statusLabel } from "@/lib/operator/types";
import { cn } from "@/lib/utils";

const title = "Print Centre — Shop OS operator";
const description =
  "Realtime print queue: search, filter by status and date, select jobs in bulk and move them from queued to completed.";

export const Route = createFileRoute("/operator/jobs")({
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
  component: OperatorJobs,
});

type Filter = "all" | (typeof statusFlow)[number];
type DateFilter = "all" | "today" | "week";

function withinDate(iso: string, range: DateFilter) {
  if (range === "all") return true;
  const diff = Date.now() - new Date(iso).getTime();
  if (range === "today") {
    const d = new Date(iso);
    const now = new Date();
    return d.toDateString() === now.toDateString();
  }
  return diff <= 7 * 24 * 60 * 60 * 1000;
}

function OperatorJobs() {
  const { jobs, advanceJob, markPaid, cancelJob } = useOperator();
  const [filter, setFilter] = useState<Filter>("all");
  const [dateFilter, setDateFilter] = useState<DateFilter>("all");
  const [query, setQuery] = useState("");
  const [selected, setSelected] = useState<string[]>([]);

  const filtered = jobs.filter((job) => {
    const matchesStatus = filter === "all" || job.status === filter;
    const q = query.trim().toLowerCase();
    const matchesQuery =
      !q ||
      [job.jobNumber, job.token, job.customerName, job.customerPhone, ...job.fileNames]
        .join(" ")
        .toLowerCase()
        .includes(q);
    return matchesStatus && matchesQuery && withinDate(job.createdAt, dateFilter);
  });

  const filters: Filter[] = ["all", ...statusFlow];
  const dateFilters: { value: DateFilter; label: string }[] = [
    { value: "all", label: "All time" },
    { value: "today", label: "Today" },
    { value: "week", label: "This week" },
  ];

  const allSelected = filtered.length > 0 && selected.length === filtered.length;
  const toggle = (id: string) =>
    setSelected((s) => (s.includes(id) ? s.filter((x) => x !== id) : [...s, id]));

  const runBulk = (fn: (id: string) => void) => {
    selected.forEach(fn);
    setSelected([]);
  };

  return (
    <div className="mx-auto w-full max-w-5xl px-4 pt-6 md:px-8 md:pt-10">
      <OperatorHeader title="Print Centre" subtitle={`${jobs.length} jobs in the system`} />

      <Input
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        placeholder="Search by token, job number, customer or file"
        aria-label="Search jobs"
        className="mt-5 h-12 rounded-3xl"
      />

      <div className="mt-3 flex flex-wrap gap-2">
        {filters.map((f) => {
          const active = filter === f;
          const count = f === "all" ? jobs.length : jobs.filter((j) => j.status === f).length;
          return (
            <button
              key={f}
              type="button"
              aria-pressed={active}
              onClick={() => setFilter(f)}
              className={cn(
                "rounded-3xl border px-4 py-2 text-xs font-bold transition-all active:scale-[0.97]",
                active
                  ? "gradient-primary border-transparent text-primary-foreground shadow-glow"
                  : "border-border bg-card/70 text-muted-foreground hover:border-primary/40",
              )}
            >
              {f === "all" ? "All" : statusLabel[f]} · {count}
            </button>
          );
        })}
      </div>

      <div className="mt-2 flex flex-wrap gap-2">
        {dateFilters.map(({ value, label }) => {
          const active = dateFilter === value;
          return (
            <button
              key={value}
              type="button"
              aria-pressed={active}
              onClick={() => setDateFilter(value)}
              className={cn(
                "rounded-3xl border px-4 py-2 text-xs font-bold transition-all active:scale-[0.97]",
                active
                  ? "border-primary/50 bg-primary-soft text-primary"
                  : "border-border bg-card/70 text-muted-foreground hover:border-primary/40",
              )}
            >
              {label}
            </button>
          );
        })}
      </div>

      <div className="glass mt-4 flex flex-wrap items-center gap-3 rounded-4xl px-4 py-3 shadow-soft">
        <label className="flex items-center gap-2 text-xs font-bold">
          <Checkbox
            checked={allSelected}
            onCheckedChange={(v) => setSelected(v ? filtered.map((j) => j.id) : [])}
            aria-label="Select all jobs"
          />
          Select all
        </label>
        <span className="text-xs text-muted-foreground">{selected.length} selected</span>
        <div className="ml-auto flex flex-wrap gap-2">
          <Button
            variant="hero"
            size="sm"
            disabled={selected.length === 0}
            onClick={() => runBulk(advanceJob)}
          >
            <CheckCheck /> Advance
          </Button>
          <Button
            variant="glass"
            size="sm"
            disabled={selected.length === 0}
            onClick={() => runBulk(markPaid)}
          >
            <IndianRupee /> Mark paid
          </Button>
          <Button
            variant="ghost"
            size="sm"
            className="text-destructive"
            disabled={selected.length === 0}
            onClick={() => runBulk(cancelJob)}
          >
            <Trash2 /> Delete
          </Button>
          {selected.length > 0 && (
            <Button variant="ghost" size="sm" onClick={() => setSelected([])}>
              <X /> Clear
            </Button>
          )}
        </div>
      </div>

      <div className="mt-5 space-y-3">
        {filtered.length === 0 ? (
          <p className="glass rounded-4xl p-6 text-sm text-muted-foreground">
            No jobs match this filter.
          </p>
        ) : (
          filtered.map((job) => (
            <div key={job.id} className="flex items-start gap-3">
              <Checkbox
                className="mt-6"
                checked={selected.includes(job.id)}
                onCheckedChange={() => toggle(job.id)}
                aria-label={`Select job ${job.jobNumber}`}
              />
              <div className="min-w-0 flex-1">
                <JobCard job={job} />
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
