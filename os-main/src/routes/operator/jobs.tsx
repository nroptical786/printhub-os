import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { CheckCheck, IndianRupee, Printer, Trash2, X } from "lucide-react";

import {
  AppleCard,
  AppleEmptyState,
  AppleSearchBar,
  AppleSegmentedControl,
} from "@/components/apple-ui";
import { JobCard } from "@/components/operator/job-card";
import { OperatorHeader } from "@/components/shell/operator-shell";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { useOperator } from "@/lib/operator/store";
import { statusFlow, statusLabel } from "@/lib/operator/types";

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

      <div className="mt-5 flex flex-col gap-3 sm:flex-row sm:items-center">
        <AppleSearchBar
          value={query}
          onChange={setQuery}
          placeholder="Search by token, job number, customer or file"
          className="flex-1"
        />
        <AppleSegmentedControl
          value={dateFilter}
          onChange={setDateFilter}
          options={dateFilters}
        />
      </div>

      <div className="mt-3 overflow-x-auto pb-1">
        <AppleSegmentedControl
          value={filter}
          onChange={setFilter}
          options={filters.map((f) => ({
            value: f,
            label: f === "all" ? "All" : statusLabel[f],
            count: f === "all" ? jobs.length : jobs.filter((j) => j.status === f).length,
          }))}
        />
      </div>

      <AppleCard padding="sm" className="mt-4 flex flex-wrap items-center gap-3">
        <label className="flex min-h-[36px] items-center gap-2 text-xs font-semibold text-[#1D1D1F]">
          <Checkbox
            checked={allSelected}
            onCheckedChange={(v) => setSelected(v ? filtered.map((j) => j.id) : [])}
            aria-label="Select all jobs"
          />
          Select all
        </label>
        <span className="text-xs font-medium text-[#6E6E73]">{selected.length} selected</span>
        <div className="ml-auto flex flex-wrap gap-2">
          <Button
            size="sm"
            className="min-h-[36px] rounded-full bg-[#007AFF] px-3.5 text-xs font-semibold text-white hover:bg-[#0066CC]"
            disabled={selected.length === 0}
            onClick={() => runBulk(advanceJob)}
          >
            <CheckCheck className="size-3.5" strokeWidth={1.75} /> Advance
          </Button>
          <Button
            variant="outline"
            size="sm"
            className="min-h-[36px] rounded-full border-[#E5E5EA] bg-[#F5F5F7] px-3.5 text-xs font-semibold text-[#1D1D1F]"
            disabled={selected.length === 0}
            onClick={() => runBulk(markPaid)}
          >
            <IndianRupee className="size-3.5" strokeWidth={1.75} /> Mark paid
          </Button>
          <Button
            variant="ghost"
            size="sm"
            className="min-h-[36px] rounded-full text-xs font-semibold text-[#FF3B30] hover:bg-[#FF3B30]/10"
            disabled={selected.length === 0}
            onClick={() => runBulk(cancelJob)}
          >
            <Trash2 className="size-3.5" strokeWidth={1.75} /> Delete
          </Button>
          {selected.length > 0 && (
            <Button variant="ghost" size="sm" className="min-h-[36px] rounded-full text-xs" onClick={() => setSelected([])}>
              <X className="size-3.5" strokeWidth={1.75} /> Clear
            </Button>
          )}
        </div>
      </AppleCard>

      <div className="mt-5 space-y-3">
        {filtered.length === 0 ? (
          <AppleEmptyState
            icon={Printer}
            title="No jobs match this filter"
            description="Try clearing your search query or switching the status tab above."
          />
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
