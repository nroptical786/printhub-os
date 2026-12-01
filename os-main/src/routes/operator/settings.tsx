import { createFileRoute, Link } from "@tanstack/react-router";
import { ChevronRight, Laptop } from "lucide-react";

import { OperatorHeader } from "@/components/shell/operator-shell";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { rates, formatINR } from "@/lib/print/pricing";
import { useOperator } from "@/lib/operator/store";

const title = "Shop settings — Shop OS operator";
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
  return <div className="flex items-center justify-between gap-4 py-3.5">{children}</div>;
}

function OperatorSettings() {
  const { shopOpen, setShopOpen, acceptingJobs, setAcceptingJobs } = useOperator();

  return (
    <div className="mx-auto w-full max-w-3xl px-4 pt-6 md:px-8 md:pt-10">
      <OperatorHeader title="Shop settings" subtitle="Availability, identity and rate card" />

      <section className="glass mt-6 rounded-4xl p-5 shadow-soft">
        <h2 className="text-sm font-bold uppercase tracking-wider text-muted-foreground">
          Availability
        </h2>
        <div className="mt-1 divide-y divide-border">
          <Row>
            <div>
              <p className="text-sm font-bold">Shop open</p>
              <p className="text-xs text-muted-foreground">Customers can connect with your PIN</p>
            </div>
            <Switch checked={shopOpen} onCheckedChange={setShopOpen} aria-label="Shop open" />
          </Row>
          <Row>
            <div>
              <p className="text-sm font-bold">Accepting new jobs</p>
              <p className="text-xs text-muted-foreground">Pause intake during a rush</p>
            </div>
            <Switch
              checked={acceptingJobs}
              onCheckedChange={setAcceptingJobs}
              aria-label="Accepting new jobs"
            />
          </Row>
        </div>
      </section>

      <section className="glass mt-4 rounded-4xl p-5 shadow-soft">
        <h2 className="text-sm font-bold uppercase tracking-wider text-muted-foreground">
          Shop identity
        </h2>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <div className="space-y-1.5">
            <Label htmlFor="shop-name">Shop name</Label>
            <Input
              id="shop-name"
              defaultValue="Ibrahim Digital Services"
              className="h-11 rounded-3xl"
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="shop-area">Area</Label>
            <Input id="shop-area" defaultValue="Kurnool Main Road" className="h-11 rounded-3xl" />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="shop-pin">Connection PIN</Label>
            <Input id="shop-pin" defaultValue="1234" maxLength={4} className="h-11 rounded-3xl" />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="shop-turnaround">Turnaround (minutes)</Label>
            <Input
              id="shop-turnaround"
              type="number"
              defaultValue={8}
              className="h-11 rounded-3xl"
            />
          </div>
        </div>
      </section>

      <section className="glass mt-4 rounded-4xl p-5 shadow-soft">
        <h2 className="text-sm font-bold uppercase tracking-wider text-muted-foreground">
          Rate card
        </h2>
        <dl className="mt-3 grid grid-cols-2 gap-2 text-sm sm:grid-cols-3">
          {[
            ["B&W per page", formatINR(rates.bwPerPage)],
            ["Colour per page", formatINR(rates.colorPerPage)],
            ["A4 paper", formatINR(rates.paper.A4)],
            ["A3 paper", formatINR(rates.paper.A3)],
            ["Cover page", formatINR(rates.coverPage)],
            ["GST", `${rates.gstRate * 100}%`],
          ].map(([label, value]) => (
            <div key={label} className="rounded-3xl bg-card/70 px-3 py-3">
              <dt className="text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">
                {label}
              </dt>
              <dd className="mt-0.5 font-bold">{value}</dd>
            </div>
          ))}
        </dl>
        <p className="mt-3 text-xs text-muted-foreground">
          Rates are read-only in this build and will become editable once the shop backend is
          connected.
        </p>
      </section>

      <section className="glass mt-4 rounded-4xl p-5 shadow-soft">
        <h2 className="text-sm font-bold uppercase tracking-wider text-muted-foreground">
          Manage Devices & Companion
        </h2>
        <Link
          to="/operator/clipboard"
          className="mt-3 flex items-center justify-between rounded-3xl border border-border/60 bg-card/70 p-4 transition-colors hover:bg-accent/60"
        >
          <div className="flex items-center gap-3">
            <span className="inline-flex size-10 items-center justify-center rounded-2xl bg-primary-soft text-primary">
              <Laptop className="size-5" />
            </span>
            <div>
              <p className="text-sm font-bold">Floating Clipboard Companion Devices</p>
              <p className="text-xs text-muted-foreground">
                View authorized Windows PCs, deactivate old devices, and check license quota
              </p>
            </div>
          </div>
          <ChevronRight className="size-5 text-muted-foreground" />
        </Link>
      </section>
    </div>
  );
}
