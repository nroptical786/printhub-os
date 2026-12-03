import { createFileRoute, Link } from "@tanstack/react-router";
import { ChevronRight, Laptop } from "lucide-react";

import { AppleCard } from "@/components/apple-ui";
import { AppearanceControl } from "@/components/apple-ui/appearance-control";
import { OperatorHeader } from "@/components/shell/operator-shell";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { formatINR, rates } from "@/lib/print/pricing";
import { useOperator } from "@/lib/operator/store";

const title = "Shop settings — SkipPrint operator";
const description =
  "Configure your shop PIN, counter availability, turnaround time and the rate card used for live customer pricing.";

export const Route = createFileRoute("/operator/settings")({
  head: () => ({
    meta: [
      { title },
      { name: "description", content: description },
      { property: "og:title", content: title },
      { property: "og:description", content: description },
    ],
  }),
  component: OperatorSettings,
});

function Row({ children }: { children: React.ReactNode }) {
  return <div className="flex min-h-[56px] items-center justify-between gap-4 py-3.5">{children}</div>;
}

function OperatorSettings() {
  const { shopOpen, setShopOpen, acceptingJobs, setAcceptingJobs } = useOperator();

  return (
    <div className="mx-auto w-full max-w-3xl px-4 pt-6 md:px-8 md:pt-10 space-y-5">
      <OperatorHeader title="Shop settings" subtitle="Availability, identity, appearance and rate card" />

      <AppearanceControl />

      <AppleCard padding="md">
        <h2 className="text-[11px] font-semibold uppercase tracking-[0.06em] text-[#8E8E93]">
          Availability
        </h2>
        <div className="mt-1 divide-y divide-[#E5E5EA]/70">
          <Row>
            <div>
              <p className="text-sm font-semibold text-[#1D1D1F]">Shop open</p>
              <p className="text-xs text-[#6E6E73]">Customers can connect with your PIN</p>
            </div>
            <Switch checked={shopOpen} onCheckedChange={setShopOpen} aria-label="Shop open" />
          </Row>
          <Row>
            <div>
              <p className="text-sm font-semibold text-[#1D1D1F]">Accepting new jobs</p>
              <p className="text-xs text-[#6E6E73]">Pause intake during a rush</p>
            </div>
            <Switch
              checked={acceptingJobs}
              onCheckedChange={setAcceptingJobs}
              aria-label="Accepting new jobs"
            />
          </Row>
        </div>
      </AppleCard>

      <AppleCard padding="md">
        <h2 className="text-[11px] font-semibold uppercase tracking-[0.06em] text-[#8E8E93]">
          Shop identity
        </h2>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <div className="space-y-1.5">
            <Label htmlFor="shop-name" className="text-xs font-semibold text-[#1D1D1F]">Shop name</Label>
            <Input
              id="shop-name"
              defaultValue="Ibrahim Digital Services"
              className="h-11 rounded-xl border-[#E5E5EA] bg-[#F5F5F7]/60 focus:border-[#007AFF] focus:bg-white"
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="shop-area" className="text-xs font-semibold text-[#1D1D1F]">Area</Label>
            <Input
              id="shop-area"
              defaultValue="Kurnool Main Road"
              className="h-11 rounded-xl border-[#E5E5EA] bg-[#F5F5F7]/60 focus:border-[#007AFF] focus:bg-white"
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="shop-pin" className="text-xs font-semibold text-[#1D1D1F]">Connection PIN</Label>
            <Input
              id="shop-pin"
              defaultValue="1234"
              maxLength={4}
              className="h-11 rounded-xl border-[#E5E5EA] bg-[#F5F5F7]/60 font-mono focus:border-[#007AFF] focus:bg-white"
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="shop-turnaround" className="text-xs font-semibold text-[#1D1D1F]">Turnaround (minutes)</Label>
            <Input
              id="shop-turnaround"
              type="number"
              defaultValue={8}
              className="h-11 rounded-xl border-[#E5E5EA] bg-[#F5F5F7]/60 focus:border-[#007AFF] focus:bg-white"
            />
          </div>
        </div>
      </AppleCard>

      <AppleCard padding="md">
        <h2 className="text-[11px] font-semibold uppercase tracking-[0.06em] text-[#8E8E93]">
          Rate card
        </h2>
        <dl className="mt-3 grid grid-cols-2 gap-2.5 text-sm sm:grid-cols-3">
          {[
            ["B&W per page", formatINR(rates.bwPerPage)],
            ["Colour per page", formatINR(rates.colorPerPage)],
            ["A4 paper", formatINR(rates.paper.A4)],
            ["A3 paper", formatINR(rates.paper.A3)],
            ["Cover page", formatINR(rates.coverPage)],
            ["GST", `${rates.gstRate * 100}%`],
          ].map(([label, value]) => (
            <div key={label} className="rounded-2xl border border-[#E5E5EA]/70 bg-[#F5F5F7]/60 px-3.5 py-3">
              <dt className="text-[11px] font-semibold uppercase tracking-wide text-[#6E6E73]">
                {label}
              </dt>
              <dd className="mt-0.5 font-bold tabular-nums text-[#1D1D1F]">{value}</dd>
            </div>
          ))}
        </dl>
        <p className="mt-3 text-xs text-[#6E6E73]">
          Rates are read-only in this build and will become editable once the shop backend is connected.
        </p>
      </AppleCard>

      <AppleCard padding="md">
        <h2 className="text-[11px] font-semibold uppercase tracking-[0.06em] text-[#8E8E93]">
          Manage Devices & Companion
        </h2>
        <Link
          to="/operator/clipboard"
          className="mt-3 flex min-h-[56px] items-center justify-between rounded-2xl border border-[#E5E5EA] bg-[#F5F5F7]/50 p-3.5 transition-colors hover:bg-[#F5F5F7]"
        >
          <div className="flex items-center gap-3">
            <span className="inline-flex size-10 items-center justify-center rounded-xl bg-[#007AFF]/10 text-[#007AFF]">
              <Laptop className="size-5" strokeWidth={1.75} />
            </span>
            <div>
              <p className="text-sm font-semibold text-[#1D1D1F]">Floating Clipboard Companion Devices</p>
              <p className="text-xs text-[#6E6E73]">
                View authorized Windows PCs, deactivate old devices, and check license quota
              </p>
            </div>
          </div>
          <ChevronRight className="size-4 text-[#8E8E93]" strokeWidth={1.75} />
        </Link>
      </AppleCard>
    </div>
  );
}
