import { createFileRoute } from "@tanstack/react-router";
import { Plus, Search } from "lucide-react";
import { useMemo, useState } from "react";
import { toast } from "sonner";

import { AdminHeader } from "@/components/shell/admin-shell";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useDemo } from "@/demo/store";
import { useAdmin } from "@/lib/admin/store";
import { planLabel, stateLabel, type PlanTier, type ShopState } from "@/lib/admin/types";
import { formatINR } from "@/lib/print/pricing";
import { cn } from "@/lib/utils";

const title = "Shop directory — Shop OS admin";
const description =
  "Search every connected print shop, change subscription tiers, suspend or reactivate accounts and review per-shop revenue at a glance.";

export const Route = createFileRoute("/admin/shops")({
  head: () => ({
    meta: [
      { title },
      { name: "description", content: description },
      { property: "og:title", content: title },
      { property: "og:description", content: description },
    ],
  }),
  component: AdminShops,
});

const filters: { value: ShopState | "all"; label: string }[] = [
  { value: "all", label: "All" },
  { value: "active", label: "Active" },
  { value: "trial", label: "Trial" },
  { value: "suspended", label: "Suspended" },
];

const tiers: PlanTier[] = ["starter", "growth", "enterprise"];

const stateStyles: Record<ShopState, string> = {
  active: "bg-success-soft text-success",
  trial: "bg-primary-soft text-primary",
  suspended: "bg-destructive/10 text-destructive",
};

function CreateShopDialog() {
  const { createShop } = useDemo();
  const [open, setOpen] = useState(false);
  const [name, setName] = useState("");
  const [owner, setOwner] = useState("");
  const [ownerEmail, setOwnerEmail] = useState("");
  const [city, setCity] = useState("Hyderabad");
  const [area, setArea] = useState("");
  const [pin, setPin] = useState("5566");
  const [plan, setPlan] = useState<PlanTier>("starter");

  const submit = () => {
    if (!name.trim() || !owner.trim() || pin.trim().length !== 4) {
      toast.error("Enter shop name, owner, and a 4-digit PIN");
      return;
    }
    createShop({
      name,
      owner,
      ownerEmail: ownerEmail || `${owner.toLowerCase().replace(/\s+/g, "")}@shopos.demo`,
      city,
      area: area || "Main Market",
      pin,
      plan,
    });
    toast.success(`Created shop ${name}`);
    setOpen(false);
    setName("");
    setOwner("");
    setOwnerEmail("");
    setArea("");
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button variant="hero" size="sm" className="rounded-2xl gap-1.5">
          <Plus className="size-4" /> Create Shop
        </Button>
      </DialogTrigger>
      <DialogContent className="rounded-4xl max-w-md">
        <DialogHeader>
          <DialogTitle>Create Demo Print Shop</DialogTitle>
          <DialogDescription>
            Add a new partner shop to the Shop OS network.
          </DialogDescription>
        </DialogHeader>
        <div className="space-y-3 py-2">
          <div className="space-y-1">
            <Label>Shop Name</Label>
            <Input value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g. City Print Express" className="rounded-2xl" />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1">
              <Label>Owner Name</Label>
              <Input value={owner} onChange={(e) => setOwner(e.target.value)} placeholder="Arjun Rao" className="rounded-2xl" />
            </div>
            <div className="space-y-1">
              <Label>4-Digit PIN</Label>
              <Input value={pin} maxLength={4} onChange={(e) => setPin(e.target.value.replace(/\D/g, ""))} className="rounded-2xl font-mono" />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1">
              <Label>City</Label>
              <Input value={city} onChange={(e) => setCity(e.target.value)} className="rounded-2xl" />
            </div>
            <div className="space-y-1">
              <Label>Plan</Label>
              <div className="flex gap-1 pt-1">
                {tiers.map((t) => (
                  <Button
                    key={t}
                    type="button"
                    size="sm"
                    variant={plan === t ? "hero" : "outline"}
                    className="rounded-xl text-[11px] capitalize flex-1"
                    onClick={() => setPlan(t)}
                  >
                    {t}
                  </Button>
                ))}
              </div>
            </div>
          </div>
        </div>
        <DialogFooter>
          <Button variant="ghost" onClick={() => setOpen(false)} className="rounded-2xl">Cancel</Button>
          <Button variant="hero" onClick={submit} className="rounded-2xl">Create Shop</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

function AdminShops() {
  const { shops, setPlan, setState } = useAdmin();
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState<ShopState | "all">("all");

  const visible = useMemo(() => {
    const q = query.trim().toLowerCase();
    return shops.filter((shop) => {
      const matchesFilter = filter === "all" || shop.state === filter;
      const matchesQuery =
        !q ||
        shop.name.toLowerCase().includes(q) ||
        shop.owner.toLowerCase().includes(q) ||
        shop.city.toLowerCase().includes(q) ||
        shop.pin.includes(q);
      return matchesFilter && matchesQuery;
    });
  }, [shops, query, filter]);

  return (
    <div className="mx-auto w-full max-w-6xl px-4 pt-6 md:px-8 md:pt-10">
      <AdminHeader
        title="Shop directory"
        subtitle={`${shops.length} shops on the network`}
        action={<CreateShopDialog />}
      />

      <div className="mt-5 flex flex-col gap-3 md:flex-row md:items-center">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-4 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search by shop, owner, city or PIN"
            aria-label="Search shops"
            className="h-12 rounded-3xl pl-11"
          />
        </div>
        <div className="flex gap-2 overflow-x-auto pb-1">
          {filters.map((f) => (
            <button
              key={f.value}
              type="button"
              aria-pressed={filter === f.value}
              onClick={() => setFilter(f.value)}
              className={cn(
                "whitespace-nowrap rounded-3xl border px-4 py-2.5 text-sm font-semibold transition-all active:scale-[0.97]",
                filter === f.value
                  ? "gradient-primary border-transparent text-primary-foreground shadow-glow"
                  : "border-border bg-card/70 text-muted-foreground hover:border-primary/40",
              )}
            >
              {f.label}
            </button>
          ))}
        </div>
      </div>

      <div className="mt-5 space-y-3">
            {visible.map((shop) => (
              <article key={shop.id} className="glass rounded-4xl p-5 shadow-soft">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="min-w-0">
                    <h2 className="truncate text-base font-bold">{shop.name}</h2>
                    <p className="text-xs text-muted-foreground">
                      {shop.owner} · {shop.city} · PIN {shop.pin} · joined{" "}
                      {new Date(shop.joinedOn).toLocaleDateString("en-IN", {
                        month: "short",
                        year: "numeric",
                      })}
                    </p>
                  </div>
                  <span
                    className={cn(
                      "rounded-full px-3 py-1 text-[11px] font-bold",
                      stateStyles[shop.state],
                    )}
                  >
                    {stateLabel[shop.state]}
                  </span>
                </div>

                <div className="mt-4 grid grid-cols-2 gap-2 md:grid-cols-4">
                  {[
                    ["Jobs today", String(shop.jobsToday)],
                    ["Revenue (month)", formatINR(shop.revenueMonth)],
                    ["Printers", String(shop.printers)],
                    [
                      "Renews",
                      new Date(shop.renewsOn).toLocaleDateString("en-IN", {
                        day: "numeric",
                        month: "short",
                      }),
                    ],
                  ].map(([label, value]) => (
                    <div key={label} className="rounded-3xl bg-card/70 px-3 py-2.5">
                      <p className="text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">
                        {label}
                      </p>
                      <p className="text-sm font-bold">{value}</p>
                    </div>
                  ))}
                </div>

                <div className="mt-4 flex flex-wrap items-center gap-2">
                  <span className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                    Plan
                  </span>
                  {tiers.map((tier) => (
                    <button
                      key={tier}
                      type="button"
                      aria-pressed={shop.plan === tier}
                      onClick={() => {
                        setPlan(shop.id, tier);
                        toast.success(`${shop.name} moved to ${planLabel[tier]}`);
                      }}
                      className={cn(
                        "rounded-2xl border px-3 py-1.5 text-xs font-bold transition-all active:scale-[0.97]",
                        shop.plan === tier
                          ? "gradient-primary border-transparent text-primary-foreground"
                          : "border-border bg-card/70 text-muted-foreground hover:border-primary/40",
                      )}
                    >
                      {planLabel[tier]}
                    </button>
                  ))}

                  <div className="ml-auto flex gap-2">
                    {shop.state === "suspended" ? (
                      <Button
                        size="sm"
                        onClick={() => {
                          setState(shop.id, "active");
                          toast.success(`${shop.name} reactivated`);
                        }}
                      >
                        Reactivate
                      </Button>
                    ) : (
                      <Button
                        size="sm"
                        variant="ghost"
                        className="text-destructive hover:bg-destructive/10"
                        onClick={() => {
                          setState(shop.id, "suspended");
                          toast(`${shop.name} suspended`);
                        }}
                      >
                        Suspend
                      </Button>
                    )}
                  </div>
                </div>
          </article>
        ))}

        {visible.length === 0 && (
          <div className="glass rounded-4xl p-10 text-center shadow-soft">
            <p className="text-sm font-semibold">No shops match this search</p>
            <p className="mt-1 text-xs text-muted-foreground">Try a different name, city or PIN.</p>
          </div>
        )}
      </div>
    </div>
  );
}
