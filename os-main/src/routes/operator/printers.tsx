import { createFileRoute } from "@tanstack/react-router";
import { useCallback, useEffect, useState } from "react";
import {
  CheckCircle2,
  Droplet,
  FileStack,
  Laptop,
  Plus,
  Power,
  RefreshCw,
  RotateCcw,
  Star,
  Trash2,
  WifiOff,
} from "lucide-react";
import { motion } from "motion/react";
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
import { useAuth } from "@/lib/auth";
import { useOperator } from "@/lib/operator/store";
import type { PrinterState } from "@/lib/operator/types";
import { cn } from "@/lib/utils";

const title = "Printer management — SkipPrint operator";
const description =
  "Discover Windows printers via SkipPrint Desktop Companion, save Color / Black & White / Both configurations, and manage default printers.";

export const Route = createFileRoute("/operator/printers")({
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
  component: OperatorPrinters,
});

type PrinterColorConfig = "color" | "bw" | "both";

interface DetectedWindowsPrinter {
  id: string;
  name: string;
  model: string;
  portName?: string;
  isDefault: boolean;
  connected: boolean;
  status: PrinterState;
  statusLabel: string;
  supportsColor: boolean;
  detectedAt: string;
}

interface SavedCompanionPrinter {
  id: string;
  name: string;
  model: string;
  colorConfig: PrinterColorConfig;
  isDefault: boolean;
  role: string;
  connected: boolean;
  status: PrinterState;
  supportsColor: boolean;
  updatedAt: string;
}

const COLOR_CONFIG_LABELS: Record<PrinterColorConfig, string> = {
  color: "Color Printing",
  bw: "Black & White",
  both: "Both Color & B&W",
};

const ROLE_OPTIONS = ["General", "Color Photos", "A4 Documents", "Receipts / Labels"];

const stateTone: Record<PrinterState, string> = {
  idle: "bg-primary-soft text-primary",
  printing: "bg-emerald-500/15 text-emerald-600",
  offline: "bg-muted text-muted-foreground",
  error: "bg-destructive/15 text-destructive",
};

const LOCAL_COMPANION_PRINTERS_URL = "http://127.0.0.1:47821/printers";

function Meter({
  label,
  value,
  icon: Icon,
}: {
  label: string;
  value: number;
  icon: typeof Droplet;
}) {
  return (
    <div className="rounded-3xl bg-card/70 px-3 py-3">
      <div className="flex items-center justify-between text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">
        <span className="flex items-center gap-1.5">
          <Icon className="size-3.5" /> {label}
        </span>
        <span className="text-foreground">{value}%</span>
      </div>
      <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-primary-soft">
        <motion.div
          className={cn("h-full rounded-full", value < 20 ? "bg-destructive" : "gradient-primary")}
          initial={{ width: 0 }}
          animate={{ width: `${value}%` }}
          transition={{ type: "spring", stiffness: 160, damping: 26 }}
        />
      </div>
    </div>
  );
}

function AddPrinterDialog({
  detectedPrinters,
  savedIds,
  bridgeOnline,
  refreshing,
  onRefresh,
  onSaveSelected,
}: {
  detectedPrinters: DetectedWindowsPrinter[];
  savedIds: Set<string>;
  bridgeOnline: boolean;
  refreshing: boolean;
  onRefresh: () => Promise<void>;
  onSaveSelected: (
    selections: Array<{
      printer: DetectedWindowsPrinter;
      colorConfig: PrinterColorConfig;
      role: string;
      isDefault: boolean;
    }>,
  ) => Promise<void>;
}) {
  const [open, setOpen] = useState(false);
  const [selected, setSelected] = useState<
    Record<string, { checked: boolean; colorConfig: PrinterColorConfig; role: string; isDefault: boolean }>
  >({});
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!open) return;
    void onRefresh();
  }, [open, onRefresh]);

  const togglePrinter = (p: DetectedWindowsPrinter) => {
    setSelected((prev) => {
      const curr = prev[p.id];
      if (curr?.checked) {
        return { ...prev, [p.id]: { ...curr, checked: false } };
      }
      return {
        ...prev,
        [p.id]: {
          checked: true,
          colorConfig: p.supportsColor ? "both" : "bw",
          role: "General",
          isDefault: p.isDefault,
        },
      };
    });
  };

  const selectedCount = Object.values(selected).filter((v) => v.checked).length;

  const submit = async () => {
    const items = detectedPrinters
      .filter((p) => selected[p.id]?.checked)
      .map((p) => ({
        printer: p,
        colorConfig: selected[p.id].colorConfig,
        role: selected[p.id].role,
        isDefault: selected[p.id].isDefault,
      }));
    if (items.length === 0) return;
    setSaving(true);
    await onSaveSelected(items);
    setSaving(false);
    setSelected({});
    setOpen(false);
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button variant="hero" size="sm">
          <Plus /> Add Printer
        </Button>
      </DialogTrigger>
      <DialogContent className="rounded-4xl max-w-xl">
        <DialogHeader>
          <DialogTitle>Add Detected Windows Printers</DialogTitle>
          <DialogDescription>
            Select one or more real printers discovered by the SkipPrint Desktop Companion and
            configure their printing modes.
          </DialogDescription>
        </DialogHeader>

        <div className="flex items-center justify-between gap-2 rounded-3xl bg-primary-soft/50 px-4 py-2.5 text-xs">
          <span className="flex items-center gap-2 font-semibold">
            <Laptop className="size-4 text-primary" />
            {bridgeOnline
              ? `Desktop Companion connected (${detectedPrinters.length} detected)`
              : "Using last synced Desktop Companion printers"}
          </span>
          <Button
            variant="ghost"
            size="sm"
            disabled={refreshing}
            onClick={() => void onRefresh()}
            className="h-7 rounded-2xl text-xs font-bold"
          >
            <RefreshCw className={cn("mr-1 size-3.5", refreshing && "animate-spin")} />
            Refresh
          </Button>
        </div>

        <div className="max-h-[340px] space-y-2.5 overflow-y-auto pr-1">
          {detectedPrinters.length === 0 ? (
            <div className="rounded-3xl border border-dashed border-border p-6 text-center text-xs text-muted-foreground">
              No local Windows printers detected yet. Make sure the{" "}
              <strong className="text-foreground">SkipPrint Desktop Companion</strong> is running
              and signed in on this Windows PC, then click Refresh.
            </div>
          ) : (
            detectedPrinters.map((p) => {
              const sel = selected[p.id] || {
                checked: false,
                colorConfig: p.supportsColor ? "both" : "bw",
                role: "General",
                isDefault: p.isDefault,
              };
              const alreadySaved = savedIds.has(p.name.toLowerCase());

              return (
                <div
                  key={p.id}
                  className={cn(
                    "rounded-3xl border p-3.5 transition-colors",
                    sel.checked
                      ? "border-primary bg-primary-soft/35"
                      : "border-border/70 bg-card/70",
                  )}
                >
                  <div className="flex items-start justify-between gap-3">
                    <label className="flex cursor-pointer items-start gap-2.5">
                      <input
                        type="checkbox"
                        checked={sel.checked}
                        onChange={() => togglePrinter(p)}
                        className="mt-1 size-4 accent-primary"
                      />
                      <div>
                        <div className="flex flex-wrap items-center gap-1.5">
                          <span className="text-sm font-bold text-foreground">{p.name}</span>
                          {p.isDefault && (
                            <Badge variant="outline" className="text-[10px] font-bold">
                              Windows Default
                            </Badge>
                          )}
                          {alreadySaved && (
                            <Badge className="bg-emerald-500/15 text-emerald-700 border-none text-[10px]">
                              Added
                            </Badge>
                          )}
                        </div>
                        <p className="text-xs text-muted-foreground">
                          {p.model || "Printer driver"} {p.portName ? `· ${p.portName}` : ""}
                        </p>
                      </div>
                    </label>

                    <Badge
                      className={cn(
                        "border-none text-[10px] font-bold",
                        p.connected
                          ? "bg-emerald-500/15 text-emerald-700"
                          : "bg-muted text-muted-foreground",
                      )}
                    >
                      {p.connected ? "Connected" : "Disconnected"}
                    </Badge>
                  </div>

                  {sel.checked && (
                    <div className="mt-3 grid gap-2 border-t border-border/50 pt-3 sm:grid-cols-3">
                      <div className="space-y-1">
                        <label className="text-[10px] font-bold uppercase text-muted-foreground">
                          Configuration
                        </label>
                        <select
                          value={sel.colorConfig}
                          onChange={(e) =>
                            setSelected((prev) => ({
                              ...prev,
                              [p.id]: {
                                ...sel,
                                colorConfig: e.target.value as PrinterColorConfig,
                              },
                            }))
                          }
                          className="h-8 w-full rounded-xl border border-border bg-background px-2 text-xs font-semibold"
                        >
                          <option value="color">Color</option>
                          <option value="bw">Black &amp; White</option>
                          <option value="both">Both (Color &amp; B&amp;W)</option>
                        </select>
                      </div>

                      <div className="space-y-1">
                        <label className="text-[10px] font-bold uppercase text-muted-foreground">
                          Requirement
                        </label>
                        <select
                          value={sel.role}
                          onChange={(e) =>
                            setSelected((prev) => ({
                              ...prev,
                              [p.id]: { ...sel, role: e.target.value },
                            }))
                          }
                          className="h-8 w-full rounded-xl border border-border bg-background px-2 text-xs font-semibold"
                        >
                          {ROLE_OPTIONS.map((r) => (
                            <option key={r} value={r}>
                              {r}
                            </option>
                          ))}
                        </select>
                      </div>

                      <div className="flex items-end">
                        <label className="flex h-8 w-full cursor-pointer items-center justify-center gap-1.5 rounded-xl border border-border bg-background px-2 text-xs font-semibold">
                          <input
                            type="checkbox"
                            checked={sel.isDefault}
                            onChange={(e) =>
                              setSelected((prev) => ({
                                ...prev,
                                [p.id]: { ...sel, isDefault: e.target.checked },
                              }))
                            }
                          />
                          Default
                        </label>
                      </div>
                    </div>
                  )}
                </div>
              );
            })
          )}
        </div>

        <DialogFooter>
          <Button
            variant="hero"
            onClick={() => void submit()}
            disabled={saving || selectedCount === 0}
          >
            {saving
              ? "Saving…"
              : `Save ${selectedCount > 0 ? `${selectedCount} ` : ""}Selected Printer${selectedCount === 1 ? "" : "s"}`}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

function OperatorPrinters() {
  const { user, demoUser } = useAuth();
  const userId = user?.id || demoUser?.id || "demo-operator-01";
  const { printers: legacyPrinters, setPrinterState, removePrinter: removeLegacyPrinter } =
    useOperator();

  const [detectedPrinters, setDetectedPrinters] = useState<DetectedWindowsPrinter[]>([]);
  const [savedPrinters, setSavedPrinters] = useState<SavedCompanionPrinter[]>([]);
  const [bridgeOnline, setBridgeOnline] = useState(false);
  const [refreshing, setRefreshing] = useState(false);

  const storageKey = `printhub-saved-printers-${userId}`;

  const persistSavedPrinters = useCallback(
    async (next: SavedCompanionPrinter[]) => {
      setSavedPrinters(next);
      try {
        window.localStorage.setItem(storageKey, JSON.stringify(next));
      } catch {}
      try {
        await fetch("/api/companion/printers", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ action: "save_configs", userId, saved: next }),
        });
      } catch {
        // Offline or transient network error; localStorage preserves config
      }
    },
    [storageKey, userId],
  );

  const refreshDetectedPrinters = useCallback(async () => {
    setRefreshing(true);
    let localDetected: DetectedWindowsPrinter[] = [];
    let isLocalOnline = false;

    try {
      const controller = new AbortController();
      const t = setTimeout(() => controller.abort(), 2000);
      const res = await fetch(LOCAL_COMPANION_PRINTERS_URL, {
        signal: controller.signal,
        cache: "no-store",
      });
      clearTimeout(t);
      if (res.ok) {
        const data = (await res.json()) as { ok: boolean; printers?: DetectedWindowsPrinter[] };
        if (data.ok && Array.isArray(data.printers)) {
          localDetected = data.printers;
          isLocalOnline = true;
        }
      }
    } catch {
      isLocalOnline = false;
    }

    setBridgeOnline(isLocalOnline);

    try {
      const res = await fetch(`/api/companion/printers?userId=${encodeURIComponent(userId)}`, {
        cache: "no-store",
      });
      if (res.ok) {
        const serverData = (await res.json()) as {
          ok: boolean;
          detected?: DetectedWindowsPrinter[];
          saved?: SavedCompanionPrinter[];
        };
        const mergedDetected =
          localDetected.length > 0 ? localDetected : serverData.detected || [];
        setDetectedPrinters(mergedDetected);

        let initialSaved = serverData.saved || [];
        if (initialSaved.length === 0) {
          try {
            const rawLocal = window.localStorage.getItem(storageKey);
            if (rawLocal) initialSaved = JSON.parse(rawLocal) as SavedCompanionPrinter[];
          } catch {}
        }

        // Update live connected/disconnected status on saved printers
        if (mergedDetected.length > 0 && initialSaved.length > 0) {
          const map = new Map(mergedDetected.map((d) => [d.name.toLowerCase(), d]));
          initialSaved = initialSaved.map((sp) => {
            const m = map.get(sp.name.toLowerCase());
            return m
              ? { ...sp, connected: m.connected, status: m.status, supportsColor: m.supportsColor }
              : { ...sp, connected: false, status: "offline" as const };
          });
        }
        setSavedPrinters(initialSaved);
        setRefreshing(false);
        return;
      }
    } catch {}

    setDetectedPrinters(localDetected);
    setRefreshing(false);
  }, [storageKey, userId]);

  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(storageKey);
      if (raw) setSavedPrinters(JSON.parse(raw) as SavedCompanionPrinter[]);
    } catch {}
    void refreshDetectedPrinters();
  }, [refreshDetectedPrinters, storageKey]);

  const handleSaveSelected = async (
    selections: Array<{
      printer: DetectedWindowsPrinter;
      colorConfig: PrinterColorConfig;
      role: string;
      isDefault: boolean;
    }>,
  ) => {
    const now = new Date().toISOString();
    let next = [...savedPrinters];
    const hasNewDefault = selections.some((s) => s.isDefault);
    if (hasNewDefault) {
      next = next.map((p) => ({ ...p, isDefault: false }));
    }

    for (const sel of selections) {
      const idx = next.findIndex((x) => x.name.toLowerCase() === sel.printer.name.toLowerCase());
      const rec: SavedCompanionPrinter = {
        id: sel.printer.id,
        name: sel.printer.name,
        model: sel.printer.model,
        colorConfig: sel.colorConfig,
        isDefault: sel.isDefault,
        role: sel.role,
        connected: sel.printer.connected,
        status: sel.printer.status,
        supportsColor: sel.printer.supportsColor,
        updatedAt: now,
      };
      if (idx >= 0) next[idx] = rec;
      else next.push(rec);
    }

    await persistSavedPrinters(next);
    toast.success(`Saved ${selections.length} printer configuration(s)`);
  };

  const handleUpdateSavedConfig = async (
    id: string,
    patch: Partial<Pick<SavedCompanionPrinter, "colorConfig" | "role" | "isDefault">>,
  ) => {
    const next = savedPrinters.map((p) => {
      if (patch.isDefault) {
        return p.id === id ? { ...p, ...patch, isDefault: true, updatedAt: new Date().toISOString() } : { ...p, isDefault: false };
      }
      return p.id === id ? { ...p, ...patch, updatedAt: new Date().toISOString() } : p;
    });
    await persistSavedPrinters(next);
    toast.success("Printer configuration updated");
  };

  const handleRemoveSaved = async (id: string) => {
    const next = savedPrinters.filter((p) => p.id !== id);
    await persistSavedPrinters(next);
    toast.success("Printer removed");
  };

  const savedIds = new Set(savedPrinters.map((p) => p.name.toLowerCase()));

  return (
    <div className="mx-auto w-full max-w-5xl px-4 pt-6 md:px-8 md:pt-10 pb-16">
      <OperatorHeader
        title="Printer management"
        subtitle="Windows Companion printer discovery & color/B&W profiles"
        action={
          <div className="flex items-center gap-2">
            <Button
              variant="glass"
              size="sm"
              disabled={refreshing}
              onClick={() => void refreshDetectedPrinters()}
            >
              <RefreshCw className={cn("size-3.5", refreshing && "animate-spin")} /> Refresh
            </Button>
            <AddPrinterDialog
              detectedPrinters={detectedPrinters}
              savedIds={savedIds}
              bridgeOnline={bridgeOnline}
              refreshing={refreshing}
              onRefresh={refreshDetectedPrinters}
              onSaveSelected={handleSaveSelected}
            />
          </div>
        }
      />

      <div className="apple-card mt-5 flex flex-wrap items-center justify-between gap-3 p-4 text-xs">
        <div className="flex items-start gap-3">
          {bridgeOnline ? (
            <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-[#34C759]" strokeWidth={2} />
          ) : (
            <WifiOff className="mt-0.5 size-4 shrink-0 text-[#FF9500]" strokeWidth={2} />
          )}
          <div>
            <p className="font-semibold text-[#1D1D1F]">
              {bridgeOnline
                ? `Desktop Companion Bridge Connected · ${detectedPrinters.length} Windows printer(s) detected`
                : "Desktop Companion Bridge Offline"}
            </p>
            <p className="text-[#6E6E73]">
              {bridgeOnline
                ? "Real local printer status and capabilities are synced live from your Windows PC."
                : "Launch & sign in to the SkipPrint Desktop Companion to discover and sync local Windows printers."}
            </p>
          </div>
        </div>
      </div>

      {/* SAVED REAL WINDOWS PRINTERS */}
      <h2 className="mt-6 text-[11px] font-semibold uppercase tracking-[0.06em] text-[#8E8E93]">
        Configured Windows Printers ({savedPrinters.length})
      </h2>
      <div className="mt-3 grid gap-3 md:grid-cols-2">
        {savedPrinters.length === 0 ? (
          <p className="apple-card p-6 text-sm text-[#6E6E73] md:col-span-2">
            No Windows printers configured yet. Click <strong className="text-[#1D1D1F]">Add Printer</strong> to select from
            printers detected by the Desktop Companion and assign Color, Black &amp; White, or Both.
          </p>
        ) : (
          savedPrinters.map((printer) => (
            <article key={printer.id} className="apple-card p-5">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="text-[15px] font-semibold text-[#1D1D1F]">{printer.name}</h3>
                    {printer.isDefault && (
                      <Badge className="rounded-full bg-[#007AFF] text-white border-none text-[10px] font-semibold">
                        <Star className="mr-1 size-3" /> Default
                      </Badge>
                    )}
                  </div>
                  <p className="text-xs text-[#6E6E73]">{printer.model}</p>
                </div>
                <Badge
                  className={cn(
                    "rounded-full border-transparent capitalize font-semibold",
                    printer.connected
                      ? "bg-[#34C759]/15 text-[#248A3D]"
                      : "bg-[#8E8E93]/15 text-[#6E6E73]",
                  )}
                >
                  {printer.connected ? "Connected" : "Disconnected"}
                </Badge>
              </div>

              <div className="mt-4 grid grid-cols-2 gap-2.5">
                <div className="space-y-1">
                  <label className="text-[10px] font-bold uppercase text-muted-foreground">
                    Saved Configuration
                  </label>
                  <select
                    value={printer.colorConfig}
                    onChange={(e) =>
                      void handleUpdateSavedConfig(printer.id, {
                        colorConfig: e.target.value as PrinterColorConfig,
                      })
                    }
                    className="h-9 w-full rounded-2xl border border-border bg-card px-2.5 text-xs font-semibold"
                  >
                    <option value="color">{COLOR_CONFIG_LABELS.color}</option>
                    <option value="bw">{COLOR_CONFIG_LABELS.bw}</option>
                    <option value="both">{COLOR_CONFIG_LABELS.both}</option>
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] font-bold uppercase text-muted-foreground">
                    Assigned Requirement
                  </label>
                  <select
                    value={printer.role}
                    onChange={(e) =>
                      void handleUpdateSavedConfig(printer.id, { role: e.target.value })
                    }
                    className="h-9 w-full rounded-2xl border border-border bg-card px-2.5 text-xs font-semibold"
                  >
                    {ROLE_OPTIONS.map((r) => (
                      <option key={r} value={r}>
                        {r}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="mt-4 flex flex-wrap items-center gap-2">
                {!printer.isDefault && (
                  <Button
                    variant="glass"
                    size="sm"
                    onClick={() => void handleUpdateSavedConfig(printer.id, { isDefault: true })}
                  >
                    <Star className="size-3.5" /> Set Default
                  </Button>
                )}
                <Button variant="ghost" size="sm" onClick={() => window.print()}>
                  <FileStack /> Test print
                </Button>
                <Button
                  variant="ghost"
                  size="sm"
                  className="ml-auto text-destructive"
                  onClick={() => void handleRemoveSaved(printer.id)}
                  aria-label={`Remove ${printer.name}`}
                >
                  <Trash2 />
                </Button>
              </div>
            </article>
          ))
        )}
      </div>

      {/* EXISTING SHOP DEVICES (Preserved) */}
      {legacyPrinters.length > 0 && (
        <>
          <h2 className="mt-8 text-sm font-extrabold uppercase tracking-wider text-muted-foreground">
            Shop Counter Devices ({legacyPrinters.length})
          </h2>
          <div className="mt-3 grid gap-3 md:grid-cols-2">
            {legacyPrinters.map((printer) => (
              <article key={printer.id} className="glass rounded-4xl p-5 shadow-soft">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <h3 className="text-base font-bold">{printer.name}</h3>
                    <p className="text-xs text-muted-foreground">{printer.model || "Unknown model"}</p>
                  </div>
                  <Badge className={cn("border-transparent capitalize", stateTone[printer.state])}>
                    {printer.state}
                  </Badge>
                </div>

                <div className="mt-4 grid grid-cols-2 gap-2">
                  <Meter label="Paper" value={printer.paperLevel} icon={FileStack} />
                  <Meter label="Toner" value={printer.tonerLevel} icon={Droplet} />
                </div>

                <p className="mt-3 text-xs font-medium text-muted-foreground">
                  {printer.supportsColor ? "Colour capable" : "Monochrome"} · {printer.queued} in queue
                </p>

                <div className="mt-4 flex flex-wrap gap-2">
                  {printer.state === "offline" ? (
                    <Button
                      variant="hero"
                      size="sm"
                      onClick={() => setPrinterState(printer.id, "idle")}
                    >
                      <Power /> Bring online
                    </Button>
                  ) : (
                    <Button
                      variant="glass"
                      size="sm"
                      onClick={() => setPrinterState(printer.id, "offline")}
                    >
                      <Power /> Take offline
                    </Button>
                  )}
                  <Button variant="ghost" size="sm" onClick={() => setPrinterState(printer.id, "idle")}>
                    <RotateCcw /> Clear queue
                  </Button>
                  <Button
                    variant="ghost"
                    size="sm"
                    className="ml-auto text-destructive"
                    onClick={() => removeLegacyPrinter(printer.id)}
                    aria-label={`Remove ${printer.name}`}
                  >
                    <Trash2 />
                  </Button>
                </div>
              </article>
            ))}
          </div>
        </>
      )}
    </div>
  );
}
