import { useCallback, useEffect, useState } from "react";
import { PDFDocument, StandardFonts, rgb } from "pdf-lib";
import {
  CheckCircle2,
  Download,
  FileText,
  Laptop,
  Printer,
  QrCode,
  RefreshCw,
  Save,
  Star,
  Trash2,
  WifiOff,
} from "lucide-react";
import { toast } from "sonner";

import {
  AppleCard,
  AppleSegmentedControl,
  AppleStatusPill,
} from "@/components/apple-ui";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { apiFetch } from "@/lib/api";

interface SavedPrinter {
  id: string;
  external_key: string;
  name: string;
  model: string;
  printer_type: string;
  color_config: "color" | "bw" | "both";
  supported_paper_sizes: string[];
  is_default: boolean;
  role: string;
  connected: boolean;
  available: boolean;
  status: string;
  custom_bw_rate: string | null;
  custom_color_rate: string | null;
}

interface DetectedWindowsPrinter {
  id: string;
  name: string;
  model: string;
  isDefault: boolean;
  connected: boolean;
  status: string;
  supportsColor: boolean;
}

interface ShopQrInfo {
  shopName: string;
  area: string;
  city: string;
  slug: string;
  qrEnabled: boolean;
  pin: string;
  qrUrl: string;
  manualUrl: string;
  qrDataUrl: string;
  qrUpdatedAt: string;
  pinUpdatedAt: string;
}

interface ShopSettings {
  name: string;
  area: string;
  city: string;
  open: boolean;
  accepting_jobs: boolean;
  estimated_minutes: number;
  gst_rate: string;
  gst_enabled: boolean;
  pricing: {
    bwSingle?: number;
    bwDouble?: number;
    colorSingle?: number;
    colorDouble?: number;
    coverPage?: number;
    binding?: number;
    lamination?: number;
  };
}

const LOCAL_COMPANION_PRINTERS_URL = "http://127.0.0.1:47821/printers";

export function PrintSettingsPanel({ initialTab = "printers" }: { initialTab?: "printers" | "pricing" | "qr" }) {
  const [tab, setTab] = useState<"printers" | "pricing" | "qr">(initialTab);
  const [printers, setPrinters] = useState<SavedPrinter[]>([]);
  const [detected, setDetected] = useState<DetectedWindowsPrinter[]>([]);
  const [bridgeOnline, setBridgeOnline] = useState(false);
  const [qrInfo, setQrInfo] = useState<ShopQrInfo | null>(null);
  const [settings, setSettings] = useState<ShopSettings | null>(null);
  const [saving, setSaving] = useState(false);
  const [refreshingBridge, setRefreshingBridge] = useState(false);

  const loadAll = useCallback(async () => {
    const [pRes, qRes, sRes] = await Promise.all([
      apiFetch<{ ok: boolean; printers: SavedPrinter[] }>("/api/operator/printers"),
      apiFetch<{ ok: boolean; qr: ShopQrInfo }>("/api/operator/qr"),
      apiFetch<{ ok: boolean; settings: ShopSettings }>("/api/operator/settings"),
    ]);
    if (pRes.ok && pRes.data.printers) setPrinters(pRes.data.printers);
    if (qRes.ok && qRes.data.qr) setQrInfo(qRes.data.qr);
    if (sRes.ok && sRes.data.settings) setSettings(sRes.data.settings);
  }, []);

  const refreshBridge = useCallback(async () => {
    setRefreshingBridge(true);
    try {
      const res = await fetch(LOCAL_COMPANION_PRINTERS_URL, { cache: "no-store" });
      if (res.ok) {
        const data = (await res.json()) as { printers?: DetectedWindowsPrinter[] };
        setDetected(data.printers ?? []);
        setBridgeOnline(true);
      } else {
        setBridgeOnline(false);
      }
    } catch {
      setBridgeOnline(false);
    } finally {
      setRefreshingBridge(false);
    }
  }, []);

  useEffect(() => {
    void loadAll();
    void refreshBridge();
  }, [loadAll, refreshBridge]);

  async function savePrinter(payload: {
    externalKey: string;
    name: string;
    model?: string;
    printerType?: string;
    colorConfig?: "color" | "bw" | "both";
    supportedPaperSizes?: string[];
    isDefault?: boolean;
    available?: boolean;
    customBwRate?: number | null;
    customColorRate?: number | null;
  }) {
    const res = await apiFetch<{ ok: boolean }>("/api/operator/printers", {
      method: "POST",
      body: JSON.stringify(payload),
    });
    if (res.ok) {
      toast.success(`Saved printer: ${payload.name}`);
      await loadAll();
    } else {
      toast.error(res.data.error || "Failed to save printer");
    }
  }

  async function deletePrinter(id: string) {
    const res = await apiFetch("/api/operator/printers/" + id, { method: "DELETE" });
    if (res.ok) {
      toast.success("Printer removed");
      await loadAll();
    }
  }

  async function savePricingAndGst() {
    if (!settings) return;
    setSaving(true);
    const res = await apiFetch("/api/operator/settings", {
      method: "PATCH",
      body: JSON.stringify({
        open: settings.open,
        acceptingJobs: settings.accepting_jobs,
        estimatedMinutes: Number(settings.estimated_minutes),
        gstEnabled: settings.gst_enabled,
        gstRate: Number(settings.gst_rate),
        pricing: settings.pricing,
      }),
    });
    setSaving(false);
    if (res.ok) toast.success("Print pricing & GST settings saved");
    else toast.error(res.data.error || "Could not save settings");
  }

  async function downloadQrPng() {
    if (!qrInfo) return;
    const a = document.createElement("a");
    a.href = qrInfo.qrDataUrl;
    a.download = `${qrInfo.slug}-skipprint-qr.png`;
    a.click();
    toast.success("QR PNG downloaded");
  }

  async function downloadQrPdf() {
    if (!qrInfo) return;
    const pdf = await PDFDocument.create();
    const page = pdf.addPage([595.28, 841.89]); // A4
    const fontBold = await pdf.embedFont(StandardFonts.HelveticaBold);
    const fontReg = await pdf.embedFont(StandardFonts.Helvetica);

    page.drawText("SkipPrint — Scan to Print", {
      x: 150,
      y: 740,
      size: 26,
      font: fontBold,
      color: rgb(0, 0.48, 1),
    });
    page.drawText(qrInfo.shopName, {
      x: 150,
      y: 700,
      size: 18,
      font: fontBold,
      color: rgb(0.11, 0.11, 0.12),
    });
    if (qrInfo.area || qrInfo.city) {
      page.drawText([qrInfo.area, qrInfo.city].filter(Boolean).join(" · "), {
        x: 150,
        y: 676,
        size: 12,
        font: fontReg,
        color: rgb(0.43, 0.43, 0.45),
      });
    }

    const pngBytes = await fetch(qrInfo.qrDataUrl).then((r) => r.arrayBuffer());
    const qrImg = await pdf.embedPng(pngBytes);
    page.drawImage(qrImg, { x: 147, y: 340, width: 300, height: 300 });

    page.drawText(`Manual Shop PIN: ${qrInfo.pin}`, {
      x: 185,
      y: 295,
      size: 22,
      font: fontBold,
      color: rgb(0.11, 0.11, 0.12),
    });
    page.drawText(`Manual URL: ${qrInfo.manualUrl}`, {
      x: 90,
      y: 255,
      size: 10,
      font: fontReg,
      color: rgb(0.43, 0.43, 0.45),
    });

    const bytes = await pdf.save();
    const blob = new Blob([bytes.buffer as ArrayBuffer], { type: "application/pdf" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${qrInfo.slug}-counter-qr-poster.pdf`;
    a.click();
    URL.revokeObjectURL(url);
    toast.success("Printable QR PDF poster downloaded");
  }

  return (
    <div className="space-y-5">
      <AppleSegmentedControl
        value={tab}
        onChange={setTab}
        options={[
          { value: "printers", label: "Printers" },
          { value: "pricing", label: "Pricing & GST" },
          { value: "qr", label: "Customer QR & PIN" },
        ]}
      />

      {tab === "printers" && (
        <div className="space-y-4">
          <AppleCard padding="md" className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-start gap-3">
              {bridgeOnline ? (
                <CheckCircle2 className="mt-0.5 size-5 text-[#34C759]" strokeWidth={1.75} />
              ) : (
                <WifiOff className="mt-0.5 size-5 text-[#FF9500]" strokeWidth={1.75} />
              )}
              <div>
                <p className="text-sm font-semibold">
                  {bridgeOnline
                    ? `Desktop Companion Connected · ${detected.length} Windows printer(s) detected`
                    : "Desktop Companion Bridge Offline"}
                </p>
                <p className="text-xs text-[#6E6E73] dark:text-[#8E8E93]">
                  {bridgeOnline
                    ? "Import any detected local Windows printer into your shop configuration."
                    : "Open SkipPrint Companion on Windows to auto-detect local printers, or add printers manually below."}
                </p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <Button
                variant="outline"
                size="sm"
                className="rounded-full"
                disabled={refreshingBridge}
                onClick={() => void refreshBridge()}
              >
                <RefreshCw className={`size-3.5 ${refreshingBridge ? "animate-spin" : ""}`} />
                Refresh Bridge
              </Button>
              <Button
                size="sm"
                className="rounded-full bg-[#007AFF] text-white hover:bg-[#0066CC]"
                onClick={() => {
                  const name = window.prompt("Printer Name (e.g. HP LaserJet Pro M404)");
                  if (name?.trim()) {
                    void savePrinter({
                      externalKey: `manual-${Date.now()}`,
                      name: name.trim(),
                      model: "Network / USB Printer",
                      colorConfig: "both",
                      supportedPaperSizes: ["A4", "A3"],
                    });
                  }
                }}
              >
                + Add Printer
              </Button>
            </div>
          </AppleCard>

          {detected.length > 0 && (
            <AppleCard padding="md" className="space-y-3">
              <p className="text-xs font-semibold uppercase tracking-wider text-[#8E8E93]">
                Detected Local Windows Printers
              </p>
              <div className="grid gap-2.5 sm:grid-cols-2">
                {detected.map((d) => (
                  <div
                    key={d.id}
                    className="flex items-center justify-between gap-3 rounded-2xl border border-[#E5E5EA] bg-[#F5F5F7]/60 p-3 dark:border-white/10 dark:bg-[#2C2C2E]"
                  >
                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold">{d.name}</p>
                      <p className="truncate text-xs text-[#6E6E73] dark:text-[#8E8E93]">
                        {d.model} · {d.supportsColor ? "Color Capable" : "B&W"}
                      </p>
                    </div>
                    <Button
                      size="sm"
                      className="rounded-full bg-[#007AFF] text-white"
                      onClick={() =>
                        void savePrinter({
                          externalKey: d.id || d.name,
                          name: d.name,
                          model: d.model,
                          colorConfig: d.supportsColor ? "both" : "bw",
                          isDefault: d.isDefault,
                        })
                      }
                    >
                      Sync
                    </Button>
                  </div>
                ))}
              </div>
            </AppleCard>
          )}

          <div className="grid gap-3 md:grid-cols-2">
            {printers.length === 0 ? (
              <AppleCard padding="lg" className="md:col-span-2 text-center text-sm text-[#6E6E73]">
                No printers configured for this shop yet. Click <strong>+ Add Printer</strong> or sync from Desktop Companion.
              </AppleCard>
            ) : (
              printers.map((p) => (
                <AppleCard key={p.id} padding="md" className="space-y-3">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <div className="flex items-center gap-2">
                        <Printer className="size-4 text-[#007AFF]" strokeWidth={1.75} />
                        <h3 className="text-[15px] font-semibold">{p.name}</h3>
                        {p.is_default && (
                          <AppleStatusPill tone="blue">
                            <Star className="size-3" /> Default
                          </AppleStatusPill>
                        )}
                      </div>
                      <p className="text-xs text-[#6E6E73] dark:text-[#8E8E93]">
                        {p.model || p.printer_type} · {p.supported_paper_sizes.join(", ")}
                      </p>
                    </div>
                    <AppleStatusPill tone={p.available ? "green" : "gray"} dot>
                      {p.available ? p.status : "Unavailable"}
                    </AppleStatusPill>
                  </div>

                  <div className="grid grid-cols-2 gap-2 text-xs">
                    <div>
                      <Label className="text-[10px] uppercase text-[#8E8E93]">Color Profile</Label>
                      <select
                        value={p.color_config}
                        onChange={(e) =>
                          void savePrinter({
                            externalKey: p.external_key,
                            name: p.name,
                            model: p.model,
                            colorConfig: e.target.value as "color" | "bw" | "both",
                            supportedPaperSizes: p.supported_paper_sizes,
                            isDefault: p.is_default,
                            available: p.available,
                          })
                        }
                        className="mt-1 h-9 w-full rounded-xl border border-[#E5E5EA] bg-[#F5F5F7] px-2.5 text-xs font-semibold dark:border-white/10 dark:bg-[#2C2C2E]"
                      >
                        <option value="both">Both Color &amp; B&amp;W</option>
                        <option value="color">Color Only</option>
                        <option value="bw">Black &amp; White Only</option>
                      </select>
                    </div>
                    <div>
                      <Label className="text-[10px] uppercase text-[#8E8E93]">Printer Type</Label>
                      <select
                        value={p.printer_type}
                        onChange={(e) =>
                          void savePrinter({
                            externalKey: p.external_key,
                            name: p.name,
                            model: p.model,
                            printerType: e.target.value,
                            colorConfig: p.color_config,
                            supportedPaperSizes: p.supported_paper_sizes,
                            isDefault: p.is_default,
                            available: p.available,
                          })
                        }
                        className="mt-1 h-9 w-full rounded-xl border border-[#E5E5EA] bg-[#F5F5F7] px-2.5 text-xs font-semibold dark:border-white/10 dark:bg-[#2C2C2E]"
                      >
                        <option value="laser">Laser Printer</option>
                        <option value="inkjet">Inkjet / Photo</option>
                        <option value="thermal">Thermal / Receipt</option>
                        <option value="plotter">Wide / A3 Plotter</option>
                      </select>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[#E5E5EA] pt-3 dark:border-white/10">
                    <div className="flex items-center gap-2">
                      <Switch
                        checked={p.available}
                        onCheckedChange={(checked) =>
                          void savePrinter({
                            externalKey: p.external_key,
                            name: p.name,
                            colorConfig: p.color_config,
                            isDefault: p.is_default,
                            available: checked,
                          })
                        }
                      />
                      <span className="text-xs font-medium">Available</span>
                    </div>
                    <div className="flex items-center gap-1.5">
                      {!p.is_default && (
                        <Button
                          size="sm"
                          variant="outline"
                          className="h-8 rounded-full text-xs"
                          onClick={() =>
                            void savePrinter({
                              externalKey: p.external_key,
                              name: p.name,
                              colorConfig: p.color_config,
                              isDefault: true,
                              available: p.available,
                            })
                          }
                        >
                          Set Default
                        </Button>
                      )}
                      <Button
                        size="sm"
                        variant="ghost"
                        className="h-8 rounded-full text-xs text-[#FF3B30]"
                        onClick={() => void deletePrinter(p.id)}
                      >
                        <Trash2 className="size-3.5" />
                      </Button>
                    </div>
                  </div>
                </AppleCard>
              ))
            )}
          </div>
        </div>
      )}

      {tab === "pricing" && settings && (
        <AppleCard padding="lg" className="space-y-5">
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {[
              { key: "bwSingle" as const, label: "B&W Single Sided (₹/page)" },
              { key: "bwDouble" as const, label: "B&W Double Sided (₹/sheet)" },
              { key: "colorSingle" as const, label: "Color Single Sided (₹/page)" },
              { key: "colorDouble" as const, label: "Color Double Sided (₹/sheet)" },
              { key: "coverPage" as const, label: "Cover Page Extra (₹)" },
            ].map((field) => (
              <div key={field.key} className="space-y-1.5">
                <Label className="text-xs font-semibold">{field.label}</Label>
                <Input
                  type="number"
                  step="0.5"
                  min="0"
                  value={settings.pricing[field.key] ?? 0}
                  onChange={(e) =>
                    setSettings({
                      ...settings,
                      pricing: { ...settings.pricing, [field.key]: Number(e.target.value) },
                    })
                  }
                  className="h-11 rounded-xl"
                />
              </div>
            ))}

            <div className="space-y-1.5">
              <Label className="text-xs font-semibold">GST Rate (e.g. 0.18 = 18%)</Label>
              <Input
                type="number"
                step="0.01"
                min="0"
                max="0.5"
                value={settings.gst_rate}
                onChange={(e) => setSettings({ ...settings, gst_rate: e.target.value })}
                className="h-11 rounded-xl"
              />
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-4 border-t border-[#E5E5EA] pt-4 dark:border-white/10">
            <div className="flex items-center gap-3">
              <Switch
                checked={settings.gst_enabled}
                onCheckedChange={(checked) => setSettings({ ...settings, gst_enabled: checked })}
              />
              <span className="text-sm font-semibold">Apply GST to Customer Invoices</span>
            </div>
            <Button
              disabled={saving}
              onClick={() => void savePricingAndGst()}
              className="min-h-[42px] rounded-full bg-[#007AFF] px-6 text-xs font-semibold text-white hover:bg-[#0066CC]"
            >
              <Save className="size-4" /> Save Pricing &amp; GST
            </Button>
          </div>
        </AppleCard>
      )}

      {tab === "qr" && qrInfo && (
        <div className="grid gap-5 lg:grid-cols-[340px_1fr]">
          <AppleCard padding="lg" className="flex flex-col items-center text-center">
            <div className="rounded-3xl border border-[#E5E5EA] bg-white p-4 shadow-xs">
              <img src={qrInfo.qrDataUrl} alt={`${qrInfo.shopName} QR`} className="size-56" />
            </div>
            <p className="mt-4 text-xs font-semibold uppercase tracking-wider text-[#8E8E93]">
              4-Digit Shop PIN
            </p>
            <p className="mt-1 font-mono text-3xl font-bold tracking-[0.18em] text-[#007AFF] dark:text-[#0A84FF]">
              {qrInfo.pin}
            </p>
            <p className="mt-1 text-xs text-[#6E6E73] dark:text-[#8E8E93]">{qrInfo.shopName}</p>
          </AppleCard>

          <AppleCard padding="lg" className="space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h3 className="text-base font-bold flex items-center gap-2">
                  <QrCode className="size-4 text-[#007AFF]" /> Customer QR &amp; PIN Access
                </h3>
                <p className="text-xs text-[#6E6E73] dark:text-[#8E8E93]">
                  Customers who scan the QR skip PIN entry automatically. Manual URL visitors enter the 4-digit PIN.
                </p>
              </div>
              <div className="flex items-center gap-2">
                <Switch
                  checked={qrInfo.qrEnabled}
                  onCheckedChange={async (enabled) => {
                    const res = await apiFetch("/api/operator/qr/toggle", {
                      method: "PATCH",
                      body: JSON.stringify({ enabled }),
                    });
                    if (res.ok) {
                      toast.success(enabled ? "QR access enabled" : "QR access disabled");
                      await loadAll();
                    }
                  }}
                />
                <span className="text-xs font-semibold">
                  {qrInfo.qrEnabled ? "QR Enabled" : "QR Disabled"}
                </span>
              </div>
            </div>

            <div className="space-y-2 rounded-2xl bg-[#F5F5F7] p-3.5 text-xs dark:bg-[#2C2C2E]">
              <p className="font-semibold">QR Scan URL (skips PIN):</p>
              <code className="block truncate font-mono text-[11px] text-[#007AFF] dark:text-[#0A84FF]">
                {qrInfo.qrUrl}
              </code>
              <p className="pt-1 font-semibold">Manual Public URL (requires PIN):</p>
              <code className="block truncate font-mono text-[11px] text-[#6E6E73] dark:text-[#AEAEB2]">
                {qrInfo.manualUrl}
              </code>
            </div>

            <div className="flex flex-wrap gap-2.5">
              <Button variant="outline" className="rounded-full" onClick={() => void downloadQrPng()}>
                <Download className="size-4" /> Download PNG
              </Button>
              <Button variant="outline" className="rounded-full" onClick={() => void downloadQrPdf()}>
                <FileText className="size-4" /> Download Printable PDF
              </Button>
              <Button
                variant="outline"
                className="rounded-full"
                onClick={async () => {
                  const res = await apiFetch("/api/operator/qr/regenerate", { method: "POST" });
                  if (res.ok) {
                    toast.success("QR regenerated — previous QR token revoked");
                    await loadAll();
                  }
                }}
              >
                <RefreshCw className="size-4" /> Regenerate QR
              </Button>
              <Button
                variant="outline"
                className="rounded-full"
                onClick={async () => {
                  const res = await apiFetch("/api/operator/pin/regenerate", { method: "POST" });
                  if (res.ok) {
                    toast.success("New 4-digit PIN generated");
                    await loadAll();
                  }
                }}
              >
                <Laptop className="size-4" /> Regenerate PIN
              </Button>
            </div>

            <div className="flex flex-wrap gap-6 text-[11px] text-[#8E8E93]">
              <span>QR Updated: {new Date(qrInfo.qrUpdatedAt).toLocaleString("en-IN")}</span>
              <span>PIN Updated: {new Date(qrInfo.pinUpdatedAt).toLocaleString("en-IN")}</span>
            </div>
          </AppleCard>
        </div>
      )}
    </div>
  );
}
