import { createFileRoute } from "@tanstack/react-router";
import { useCallback, useEffect, useState } from "react";
import {
  AlertTriangle,
  CheckCircle2,
  CreditCard,
  Package,
} from "lucide-react";
import { toast } from "sonner";

import {
  AppleCard,
  AppleEmptyState,
  AppleMetricTile,
  AppleSearchBar,
  AppleSegmentedControl,
  AppleStatusPill,
} from "@/components/apple-ui";
import { OperatorHeader } from "@/components/shell/operator-shell";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { apiFetch } from "@/lib/api";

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

function OperatorInventory() {
  const [items, setItems] = useState<InventoryItem[]>([]);
  const [categoryFilter, setCategoryFilter] = useState<string>("all");
  const [search, setSearch] = useState("");
  const [restockItem, setRestockItem] = useState<InventoryItem | null>(null);
  const [restockQty, setRestockQty] = useState("10");

  const loadInventory = useCallback(async () => {
    const res = await apiFetch<{
      ok: boolean;
      items?: Array<{
        id: string;
        name: string;
        category: InventoryItem["category"];
        stock: number;
        min_threshold: number;
        unit: string;
        unit_cost: string | number;
        supplier: string;
      }>;
    }>("/api/operator/inventory");
    if (res.ok && res.data.items) {
      setItems(
        res.data.items.map((it) => ({
          id: it.id,
          name: it.name,
          category: it.category,
          stock: it.stock,
          minThreshold: it.min_threshold,
          unit: it.unit,
          unitCost: Number(it.unit_cost),
          supplier: it.supplier,
        })),
      );
    }
  }, []);

  useEffect(() => {
    void loadInventory();
  }, [loadInventory]);

  const quickRestock = async (id: string, qty: number) => {
    const res = await apiFetch(`/api/operator/inventory/${id}`, {
      method: "PATCH",
      body: JSON.stringify({ delta: qty }),
    });
    if (res.ok) {
      toast.success(`Added +${qty} to stock!`);
      await loadInventory();
    } else {
      toast.error(res.data.error || "Restock failed");
    }
  };

  const handleCustomRestock = async () => {
    if (!restockItem) return;
    const qty = Number(restockQty);
    if (qty > 0) {
      await quickRestock(restockItem.id, qty);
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
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <AppleMetricTile
          label="Total SKUs"
          value={items.length}
          icon={Package}
          iconTone="bg-[#007AFF]/10 text-[#007AFF]"
        />
        <AppleMetricTile
          label="Low Stock Alerts"
          value={lowStockItems.length}
          icon={AlertTriangle}
          iconTone="bg-[#FF3B30]/10 text-[#FF3B30]"
        />
        <AppleMetricTile
          label="Healthy Stock"
          value={items.length - lowStockItems.length}
          icon={CheckCircle2}
          iconTone="bg-[#34C759]/12 text-[#248A3D]"
        />
        <AppleMetricTile
          label="Stock Valuation"
          value={`₹${totalValue.toLocaleString("en-IN")}`}
          icon={CreditCard}
          iconTone="bg-[#AF52DE]/12 text-[#8944AB]"
        />
      </div>

      {/* Warning Banner if low stock */}
      {lowStockItems.length > 0 && (
        <div className="p-4 rounded-[20px] bg-[#FF3B30]/[0.07] border border-[#FF3B30]/20 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <AlertTriangle className="size-5 text-[#FF3B30] shrink-0" strokeWidth={1.75} />
            <div>
              <p className="text-xs font-semibold text-[#D70015]">
                Low Stock Warning: {lowStockItems.length} items require immediate restocking
              </p>
              <p className="text-[11px] text-[#6E6E73]">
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
            className="min-h-[38px] bg-[#FF3B30] hover:bg-[#D70015] text-white font-semibold rounded-full px-4 text-xs shrink-0"
          >
            Restock All Low Items
          </Button>
        </div>
      )}

      {/* Filter and Search Bar */}
      <AppleCard padding="sm" className="flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div className="overflow-x-auto pb-1 md:pb-0">
          <AppleSegmentedControl
            value={categoryFilter}
            onChange={setCategoryFilter}
            options={[
              { value: "all", label: "All Items" },
              { value: "paper", label: "Paper" },
              { value: "toner", label: "Toners" },
              { value: "pvc_lamination", label: "PVC & Lam" },
              { value: "binding", label: "Binding" },
            ]}
          />
        </div>

        <AppleSearchBar
          value={search}
          onChange={setSearch}
          placeholder="Search material or supplier..."
          className="w-full md:w-72"
        />
      </AppleCard>

      {/* Inventory Items Table/Card Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {filteredItems.map((item) => {
          const isLow = item.stock <= item.minThreshold;
          return (
            <AppleCard
              key={item.id}
              padding="md"
              className={`flex flex-col justify-between ${isLow ? "border-[#FF3B30]/35 bg-[#FF3B30]/[0.02]" : ""}`}
            >
              <div>
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <h3 className="font-semibold text-[15px] text-[#1D1D1F]">{item.name}</h3>
                    <p className="text-xs text-[#6E6E73] mt-0.5">
                      Supplier: <span className="font-medium text-[#1D1D1F]">{item.supplier}</span>
                    </p>
                  </div>
                  <AppleStatusPill tone={isLow ? "red" : "green"} dot>
                    {isLow ? "Low Stock" : "In Stock"}
                  </AppleStatusPill>
                </div>

                <div className="mt-4 grid grid-cols-3 gap-2 p-3 rounded-2xl bg-[#F5F5F7] text-center">
                  <div>
                    <span className="text-[10px] text-[#8E8E93] uppercase font-semibold block">
                      Current
                    </span>
                    <span
                      className={`text-lg font-bold tabular-nums ${isLow ? "text-[#FF3B30]" : "text-[#1D1D1F]"}`}
                    >
                      {item.stock}
                    </span>
                    <span className="text-[10px] text-[#6E6E73] block truncate">
                      {item.unit}
                    </span>
                  </div>

                  <div>
                    <span className="text-[10px] text-[#8E8E93] uppercase font-semibold block">
                      Safety Min
                    </span>
                    <span className="text-lg font-bold tabular-nums text-[#6E6E73]">
                      {item.minThreshold}
                    </span>
                    <span className="text-[10px] text-[#6E6E73] block">Threshold</span>
                  </div>

                  <div>
                    <span className="text-[10px] text-[#8E8E93] uppercase font-semibold block">
                      Est. Value
                    </span>
                    <span className="text-lg font-bold tabular-nums text-[#007AFF]">
                      ₹{Math.round(item.stock * item.unitCost)}
                    </span>
                    <span className="text-[10px] text-[#6E6E73] block">
                      ₹{item.unitCost}/unit
                    </span>
                  </div>
                </div>
              </div>

              {/* Quick Restock Buttons */}
              <div className="mt-4 pt-3 border-t border-[#E5E5EA] flex items-center justify-between gap-2">
                <span className="text-xs text-[#6E6E73] font-medium">Quick Add:</span>
                <div className="flex items-center gap-1.5">
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => quickRestock(item.id, 5)}
                    className="h-8 px-3 text-xs rounded-full border-[#E5E5EA] bg-[#F5F5F7] text-[#1D1D1F]"
                  >
                    +5
                  </Button>
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => quickRestock(item.id, 20)}
                    className="h-8 px-3 text-xs rounded-full border-[#E5E5EA] bg-[#F5F5F7] text-[#1D1D1F]"
                  >
                    +20
                  </Button>
                  <Button
                    size="sm"
                    onClick={() => setRestockItem(item)}
                    className="h-8 px-3.5 text-xs bg-[#007AFF] hover:bg-[#0066CC] text-white font-semibold rounded-full"
                  >
                    Custom
                  </Button>
                </div>
              </div>
            </AppleCard>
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
