import { createFileRoute } from "@tanstack/react-router";
import { useState, useEffect } from "react";
import {
  Package,
  AlertTriangle,
  Plus,
  ArrowUpDown,
  CheckCircle2,
  Droplet,
  Layers,
  CreditCard,
  FileText,
  RefreshCw,
  Search,
} from "lucide-react";
import { toast } from "sonner";

import { OperatorHeader } from "@/components/shell/operator-shell";
import { Badge } from "@/components/ui/badge";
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
import type { DemoInventoryItem } from "@/demo/types";

export const Route = createFileRoute("/operator/inventory")({
  head: () => ({
    meta: [
      { title: "Inventory & Supplies — Shop Admin" },
      {
        name: "description",
        content: "Track paper reams, toner cartridges, PVC blanks, and lamination supplies.",
      },
    ],
  }),
  component: OperatorInventory,
});

interface InventoryItem {
  id: string;
  name: string;
  category: "paper" | "toner" | "pvc_lamination" | "binding";
  stock: number;
  minThreshold: number;
  unit: string;
  unitCost: number;
  supplier: string;
}

const INITIAL_INVENTORY: InventoryItem[] = [
  {
    id: "inv-01",
    name: "A4 75 GSM JK Copier Paper",
    category: "paper",
    stock: 18,
    minThreshold: 10,
    unit: "Reams (500 sheets)",
    unitCost: 280,
    supplier: "National Paper Depot",
  },
  {
    id: "inv-02",
    name: "A4 100 GSM Bond Certificate Paper",
    category: "paper",
    stock: 4,
    minThreshold: 5,
    unit: "Reams (500 sheets)",
    unitCost: 450,
    supplier: "National Paper Depot",
  },
  {
    id: "inv-03",
    name: "A3 80 GSM Drawing & Plan Paper",
    category: "paper",
    stock: 8,
    minThreshold: 4,
    unit: "Reams (500 sheets)",
    unitCost: 540,
    supplier: "National Paper Depot",
  },
  {
    id: "inv-04",
    name: '4x6" High-Gloss Photo Paper 220 GSM',
    category: "paper",
    stock: 65,
    minThreshold: 100,
    unit: "Sheets",
    unitCost: 3.5,
    supplier: "Apex Media Supplies",
  },
  {
    id: "inv-05",
    name: "HP Laser 12A / Canon 303 Black Toner",
    category: "toner",
    stock: 3,
    minThreshold: 2,
    unit: "Cartridges",
    unitCost: 950,
    supplier: "ProTech Consumables",
  },
  {
    id: "inv-06",
    name: "Epson 003 CMYK Ink Refill Set (4x70ml)",
    category: "toner",
    stock: 2,
    minThreshold: 3,
    unit: "Sets",
    unitCost: 1600,
    supplier: "ProTech Consumables",
  },
  {
    id: "inv-07",
    name: "CR80 Blank PVC Cards (Standard 30 mil)",
    category: "pvc_lamination",
    stock: 140,
    minThreshold: 50,
    unit: "Cards",
    unitCost: 8,
    supplier: "SmartCard Solutions",
  },
  {
    id: "inv-08",
    name: "A4 Lamination Pouches (125 Micron)",
    category: "pvc_lamination",
    stock: 35,
    minThreshold: 50,
    unit: "Pouches",
    unitCost: 4.5,
    supplier: "SmartCard Solutions",
  },
  {
    id: "inv-09",
    name: "Aadhar/PAN Card Size Lamination Pouches",
    category: "pvc_lamination",
    stock: 220,
    minThreshold: 100,
    unit: "Pouches",
    unitCost: 1.2,
    supplier: "SmartCard Solutions",
  },
  {
    id: "inv-10",
    name: "Spiral Binding Coils 12mm Black",
    category: "binding",
    stock: 45,
    minThreshold: 30,
    unit: "Pieces",
    unitCost: 6,
    supplier: "Stationery Mart",
  },
];

const STORAGE_KEY = "printhub_operator_inventory";

function OperatorInventory() {
  const { state, currentShop, restockInventory } = useDemo();
  const items = state.inventory.filter((it) => !currentShop || it.shopId === currentShop.id);

  const [categoryFilter, setCategoryFilter] = useState<string>("all");
  const [search, setSearch] = useState("");
  const [restockItem, setRestockItem] = useState<DemoInventoryItem | null>(null);
  const [restockQty, setRestockQty] = useState("10");

  const quickRestock = (id: string, qty: number) => {
    restockInventory(id, qty);
    toast.success(`Added +${qty} to stock!`);
  };

  const handleCustomRestock = () => {
    if (!restockItem) return;
    const qty = Number(restockQty);
    if (qty > 0) {
      quickRestock(restockItem.id, qty);
      setRestockItem(null);
      setRestockQty("10");
    }
  };

  const lowStockItems = items.filter((it) => it.stock <= it.minThreshold);
  const totalValue = items.reduce((acc, it) => acc + it.stock * it.unitCost, 0);

  const filteredItems = items.filter((it) => {
    const matchesCat = categoryFilter === "all" || it.category === categoryFilter;
    const matchesSearch =
      !search ||
      it.name.toLowerCase().includes(search.toLowerCase()) ||
      it.supplier.toLowerCase().includes(search.toLowerCase());
    return matchesCat && matchesSearch;
  });

  return (
    <div className="mx-auto w-full max-w-6xl px-4 pt-6 md:px-8 md:pt-10 pb-16 space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <OperatorHeader
          title="Inventory & Raw Materials"
          subtitle="Realtime stock levels for paper reams, toners, PVC blanks, and lamination supplies"
        />
      </div>

      {/* Overview Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="glass p-5 rounded-4xl border border-border shadow-soft">
          <div className="flex items-center justify-between text-xs font-semibold text-muted-foreground">
            <span>Total SKUs</span>
            <Package className="size-4 text-primary" />
          </div>
          <p className="text-2xl font-black text-foreground mt-2">{items.length}</p>
          <p className="text-[11px] text-muted-foreground mt-0.5">Tracked materials</p>
        </div>

        <div className="glass p-5 rounded-4xl border border-border shadow-soft">
          <div className="flex items-center justify-between text-xs font-semibold text-muted-foreground">
            <span>Low Stock Alerts</span>
            <AlertTriangle className="size-4 text-rose-500" />
          </div>
          <p className="text-2xl font-black text-rose-500 mt-2">{lowStockItems.length}</p>
          <p className="text-[11px] text-rose-500/80 mt-0.5">Below reorder threshold</p>
        </div>

        <div className="glass p-5 rounded-4xl border border-border shadow-soft">
          <div className="flex items-center justify-between text-xs font-semibold text-muted-foreground">
            <span>Healthy Stock</span>
            <CheckCircle2 className="size-4 text-emerald-500" />
          </div>
          <p className="text-2xl font-black text-emerald-500 mt-2">
            {items.length - lowStockItems.length}
          </p>
          <p className="text-[11px] text-emerald-500/80 mt-0.5">Sufficient inventory</p>
        </div>

        <div className="glass p-5 rounded-4xl border border-border shadow-soft">
          <div className="flex items-center justify-between text-xs font-semibold text-muted-foreground">
            <span>Stock Valuation</span>
            <span className="text-xs font-bold text-primary">INR</span>
          </div>
          <p className="text-2xl font-black text-foreground mt-2">
            ₹{totalValue.toLocaleString("en-IN")}
          </p>
          <p className="text-[11px] text-muted-foreground mt-0.5">Current consumable worth</p>
        </div>
      </div>

      {/* Warning Banner if low stock */}
      {lowStockItems.length > 0 && (
        <div className="p-4 rounded-3xl bg-rose-500/10 border border-rose-500/20 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <AlertTriangle className="size-5 text-rose-500 shrink-0" />
            <div>
              <p className="text-xs font-bold text-rose-600 dark:text-rose-400">
                Low Stock Warning: {lowStockItems.length} items require immediate restocking
              </p>
              <p className="text-[11px] text-muted-foreground">
                {lowStockItems.map((i) => i.name).join(" • ")}
              </p>
            </div>
          </div>
          <Button
            size="sm"
            onClick={() => {
              lowStockItems.forEach((i) => quickRestock(i.id, i.minThreshold * 2));
              toast.success("Restocked all low supplies to safe margins!");
            }}
            className="bg-rose-500 hover:bg-rose-600 text-white font-bold rounded-2xl text-xs shrink-0"
          >
            Restock All Low Items
          </Button>
        </div>
      )}

      {/* Filter and Search Bar */}
      <div className="glass p-4 rounded-4xl border border-border shadow-soft flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div className="flex items-center gap-2 overflow-x-auto pb-1 text-xs">
          {[
            { key: "all", label: "All Items" },
            { key: "paper", label: "Paper & Sheets" },
            { key: "toner", label: "Toners & Ink" },
            { key: "pvc_lamination", label: "PVC & Lamination" },
            { key: "binding", label: "Binding & Spares" },
          ].map((cat) => (
            <button
              key={cat.key}
              onClick={() => setCategoryFilter(cat.key)}
              className={`px-3.5 py-2 rounded-2xl font-semibold transition-all whitespace-nowrap ${categoryFilter === cat.key
                  ? "gradient-primary text-white shadow-glow"
                  : "bg-muted/40 hover:bg-muted text-muted-foreground"
                }`}
            >
              {cat.label}
            </button>
          ))}
        </div>

        <div className="relative w-full md:w-72">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 size-4 text-muted-foreground" />
          <Input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search material or supplier..."
            className="pl-10 h-10 rounded-2xl text-xs"
          />
        </div>
      </div>

      {/* Inventory Items Table/Card Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {filteredItems.map((item) => {
          const isLow = item.stock <= item.minThreshold;
          return (
            <div
              key={item.id}
              className={`p-5 rounded-4xl border transition-all flex flex-col justify-between ${isLow
                  ? "bg-rose-500/5 border-rose-500/30 shadow-sm"
                  : "glass border-border/80 shadow-soft"
                }`}
            >
              <div>
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <h3 className="font-bold text-sm text-foreground">{item.name}</h3>
                    <p className="text-xs text-muted-foreground mt-0.5">
                      Supplier: <span className="font-semibold">{item.supplier}</span>
                    </p>
                  </div>
                  <Badge
                    variant="secondary"
                    className={`text-[10px] font-bold uppercase shrink-0 ${isLow
                        ? "bg-rose-500/15 text-rose-600 dark:text-rose-400"
                        : "bg-emerald-500/15 text-emerald-600 dark:text-emerald-400"
                      }`}
                  >
                    {isLow ? "Low Stock" : "In Stock"}
                  </Badge>
                </div>

                <div className="mt-4 grid grid-cols-3 gap-2 p-3 rounded-2xl bg-muted/40 text-center">
                  <div>
                    <span className="text-[10px] text-muted-foreground uppercase font-bold block">
                      Current
                    </span>
                    <span
                      className={`text-lg font-black ${isLow ? "text-rose-500" : "text-foreground"}`}
                    >
                      {item.stock}
                    </span>
                    <span className="text-[10px] text-muted-foreground block truncate">
                      {item.unit}
                    </span>
                  </div>

                  <div>
                    <span className="text-[10px] text-muted-foreground uppercase font-bold block">
                      Safety Min
                    </span>
                    <span className="text-lg font-bold text-muted-foreground">
                      {item.minThreshold}
                    </span>
                    <span className="text-[10px] text-muted-foreground block">Threshold</span>
                  </div>

                  <div>
                    <span className="text-[10px] text-muted-foreground uppercase font-bold block">
                      Est. Value
                    </span>
                    <span className="text-lg font-bold text-primary">
                      ₹{Math.round(item.stock * item.unitCost)}
                    </span>
                    <span className="text-[10px] text-muted-foreground block">
                      ₹{item.unitCost}/unit
                    </span>
                  </div>
                </div>
              </div>

              {/* Quick Restock Buttons */}
              <div className="mt-4 pt-3 border-t border-border/60 flex items-center justify-between gap-2">
                <span className="text-xs text-muted-foreground font-semibold">Quick Add:</span>
                <div className="flex items-center gap-1.5">
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => quickRestock(item.id, 5)}
                    className="h-8 px-2.5 text-xs rounded-xl"
                  >
                    +5
                  </Button>
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => quickRestock(item.id, 20)}
                    className="h-8 px-2.5 text-xs rounded-xl"
                  >
                    +20
                  </Button>
                  <Button
                    size="sm"
                    onClick={() => setRestockItem(item)}
                    className="h-8 px-3 text-xs gradient-primary text-white font-bold rounded-xl shadow-glow"
                  >
                    Custom
                  </Button>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Custom Restock Modal */}
      <Dialog open={!!restockItem} onOpenChange={(open) => !open && setRestockItem(null)}>
        <DialogContent className="rounded-4xl max-w-sm">
          <DialogHeader>
            <DialogTitle>Restock Item</DialogTitle>
            <DialogDescription>
              {restockItem?.name} ({restockItem?.unit})
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-3 py-2">
            <Label>Quantity to Add</Label>
            <Input
              type="number"
              value={restockQty}
              onChange={(e) => setRestockQty(e.target.value)}
              className="rounded-2xl"
              autoFocus
            />
          </div>

          <DialogFooter>
            <Button variant="ghost" onClick={() => setRestockItem(null)} className="rounded-2xl">
              Cancel
            </Button>
            <Button
              onClick={handleCustomRestock}
              className="gradient-primary text-white font-bold rounded-2xl"
            >
              Add to Stock
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
