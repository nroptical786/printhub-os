import { motion } from "motion/react";
import { Minus, Plus } from "lucide-react";

import { OptionGroup, StepShell } from "@/components/print/step-shell";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { calculatePrice, formatINR } from "@/lib/print/pricing";
import { usePrintSession } from "@/lib/print/store";
import type { PriceBreakdown } from "@/lib/print/pricing";

export function PriceCard({
  price,
  compact = false,
}: {
  price: PriceBreakdown;
  compact?: boolean;
}) {
  const rows = [
    { label: "Printing", value: price.printing },
    { label: "Paper", value: price.paper },
    { label: "Extras", value: price.extras },
    { label: "Duplex discount", value: -price.discount },
    { label: "Subtotal", value: price.subtotal },
    { label: "GST (18%)", value: price.gst },
  ].filter((row) => row.value !== 0 || row.label === "Subtotal");

  return (
    <div className="apple-card p-5">
      <p className="text-[11px] font-semibold uppercase tracking-[0.06em] text-[#8E8E93]">
        Live price
      </p>
      {!compact && (
        <dl className="mt-3 space-y-1.5">
          {rows.map((row) => (
            <div key={row.label} className="flex justify-between text-sm">
              <dt className="text-[#6E6E73]">{row.label}</dt>
              <dd className="font-semibold tabular-nums text-[#1D1D1F]">
                {formatINR(row.value)}
              </dd>
            </div>
          ))}
        </dl>
      )}
      <div className="mt-4 flex items-end justify-between border-t border-[#E5E5EA] pt-4">
        <div>
          <p className="text-xs font-medium text-[#6E6E73]">
            {price.totalPages} pages · {price.sheets} sheets
          </p>
          <p className="text-sm font-semibold text-[#1D1D1F]">Total payable</p>
        </div>
        <motion.p
          key={price.total}
          initial={{ opacity: 0, y: -8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ type: "spring", stiffness: 320, damping: 24 }}
          className="text-3xl font-bold tracking-tight tabular-nums text-[#007AFF]"
        >
          {formatINR(price.total)}
        </motion.p>
      </div>
    </div>
  );
}

export function SettingsStep() {
  const { files, settings, shop, updateSettings, goTo } = usePrintSession();
  const price = calculatePrice(files, settings, shop);

  return (
    <StepShell
      step="settings"
      title="Print settings"
      subtitle="Every change updates the price instantly"
      onBack={() => goTo("editor")}
      footer={
        <div className="flex items-center gap-3 px-1">
          <div className="min-w-0 flex-1">
            <p className="text-[11px] font-semibold uppercase tracking-wide text-[#6E6E73]">
              Total
            </p>
            <p className="truncate text-xl font-bold tabular-nums text-[#1D1D1F]">
              {formatINR(price.total)}
            </p>
          </div>
          <Button
            size="lg"
            onClick={() => goTo("payment")}
            className="min-h-[46px] rounded-full bg-[#007AFF] px-6 text-sm font-semibold text-white hover:bg-[#0066CC]"
          >
            Continue to payment
          </Button>
        </div>
      }
    >
      <div className="grid gap-4 lg:grid-cols-[1.3fr_1fr]">
        <div className="space-y-4">
          <div className="surface-card space-y-5 p-5">
            <div>
              <p className="mb-2 text-xs font-bold uppercase tracking-wider text-muted-foreground">
                Copies
              </p>
              <div className="flex items-center gap-4">
                <Button
                  variant="glass"
                  size="icon"
                  aria-label="Fewer copies"
                  disabled={settings.copies <= 1}
                  onClick={() => updateSettings({ copies: settings.copies - 1 })}
                >
                  <Minus />
                </Button>
                <span className="w-12 text-center text-2xl font-extrabold tabular-nums">
                  {settings.copies}
                </span>
                <Button
                  variant="glass"
                  size="icon"
                  aria-label="More copies"
                  disabled={settings.copies >= 99}
                  onClick={() => updateSettings({ copies: settings.copies + 1 })}
                >
                  <Plus />
                </Button>
              </div>
            </div>

            <OptionGroup
              label="Paper size"
              value={settings.paperSize}
              columns={4}
              onChange={(paperSize) => updateSettings({ paperSize })}
              options={[
                { value: "A4", label: "A4" },
                { value: "A3", label: "A3" },
                { value: "Letter", label: "Letter" },
                { value: "Legal", label: "Legal" },
              ]}
            />

            <OptionGroup
              label="Orientation"
              value={settings.orientation}
              onChange={(orientation) => updateSettings({ orientation })}
              options={[
                { value: "portrait", label: "Portrait" },
                { value: "landscape", label: "Landscape" },
              ]}
            />

            <OptionGroup
              label="Print mode"
              value={settings.colorMode}
              onChange={(colorMode) => updateSettings({ colorMode })}
              options={[
                {
                  value: "bw",
                  label: "Black & White",
                  hint: `₹${shop?.pricing?.bwSingle ?? 2} / page`,
                },
                {
                  value: "color",
                  label: "Color",
                  hint: `₹${shop?.pricing?.colorSingle ?? 10} / page`,
                },
              ]}
            />

            <OptionGroup
              label="Sides"
              value={settings.sides}
              onChange={(sides) => updateSettings({ sides })}
              options={[
                { value: "single", label: "Single sided" },
                { value: "double", label: "Double sided", hint: "10% off" },
              ]}
            />

            <OptionGroup
              label="Margins"
              value={settings.margins}
              columns={3}
              onChange={(margins) => updateSettings({ margins })}
              options={[
                { value: "none", label: "None" },
                { value: "normal", label: "Normal" },
                { value: "wide", label: "Wide" },
              ]}
            />

            <OptionGroup
              label="Print quality"
              value={settings.quality}
              columns={3}
              onChange={(quality) => updateSettings({ quality })}
              options={[
                { value: "draft", label: "Draft" },
                { value: "standard", label: "Standard" },
                { value: "high", label: "High" },
              ]}
            />

            <OptionGroup
              label="Pages per sheet"
              value={settings.pagesPerSheet}
              columns={4}
              onChange={(pagesPerSheet) => updateSettings({ pagesPerSheet })}
              options={[1, 2, 3, 4, 6, 9, 16].map((n) => ({
                value: n as 1 | 2 | 3 | 4 | 6 | 9 | 16,
                label: String(n),
              }))}
            />

            <div className="space-y-2">
              {[
                { key: "collate" as const, label: "Collate copies" },
                { key: "reverse" as const, label: "Reverse order" },
                { key: "coverPage" as const, label: "Add cover page (₹5)" },
                { key: "bindingMargin" as const, label: "Binding margin (staple ready)" },
              ].map((toggle) => (
                <label
                  key={toggle.key}
                  className="glass flex items-center justify-between rounded-3xl px-4 py-3"
                >
                  <span className="text-sm font-semibold">{toggle.label}</span>
                  <Switch
                    checked={settings[toggle.key]}
                    onCheckedChange={(checked) => updateSettings({ [toggle.key]: checked })}
                  />
                </label>
              ))}
            </div>

            <div>
              <label
                htmlFor="print-notes"
                className="mb-2 block text-xs font-bold uppercase tracking-wider text-muted-foreground"
              >
                Notes for the shop
              </label>
              <textarea
                id="print-notes"
                value={settings.notes}
                maxLength={300}
                rows={3}
                onChange={(e) => updateSettings({ notes: e.target.value })}
                placeholder="e.g. print pages 1-4 only, staple top-left"
                className="w-full rounded-3xl border border-border bg-card/70 px-4 py-3 text-sm outline-none transition-all focus:border-primary focus:shadow-glow"
              />
            </div>
          </div>
        </div>

        <div className="lg:sticky lg:top-6 lg:self-start">
          <div
            className="apple-card mb-4 flex flex-col items-center justify-center p-6"
            aria-label="Real-time print preview"
          >
            <div className="mb-3 flex w-full items-center justify-between text-xs text-[#6E6E73]">
              <span className="font-semibold uppercase tracking-wider">Live Sheet Preview</span>
              <span>
                {settings.paperSize} · {settings.orientation} · {settings.pagesPerSheet}-up
              </span>
            </div>
            <motion.div
              layout
              className="flex items-center justify-center overflow-hidden rounded-lg border border-[#E5E5EA] bg-white shadow-md"
              style={{
                width: settings.orientation === "portrait" ? 170 : 238,
                height: settings.orientation === "portrait" ? 238 : 170,
                padding: settings.margins === "none" ? 2 : settings.margins === "wide" ? 14 : 7,
                filter: settings.colorMode === "bw" ? "grayscale(1)" : "none",
              }}
            >
              <div
                className="grid h-full w-full gap-1"
                style={gridStyle(settings.pagesPerSheet)}
              >
                {Array.from({ length: settings.pagesPerSheet }).map((_, i) => {
                  const sourceFile = files[i % Math.max(1, files.length)];
                  return (
                    <div
                      key={i}
                      className="flex items-center justify-center overflow-hidden rounded-[3px] border border-[#E5E5EA]/80 bg-[#F5F5F7]"
                    >
                      {sourceFile?.preview ? (
                        <img
                          src={sourceFile.preview}
                          alt={sourceFile.name}
                          className="h-full w-full object-contain"
                          style={{
                            transform: `rotate(${sourceFile.edit.rotate}deg) scaleX(${sourceFile.edit.flipH ? -1 : 1})`,
                            filter: `brightness(${sourceFile.edit.brightness}%) contrast(${sourceFile.edit.contrast}%) saturate(${sourceFile.edit.grayscale ? 0 : sourceFile.edit.saturation}%)`,
                          }}
                        />
                      ) : (
                        <span className="text-[9px] font-bold text-[#6E6E73] px-1 truncate">
                          {sourceFile ? `P${i + 1} · ${sourceFile.name.slice(0, 8)}` : `Page ${i + 1}`}
                        </span>
                      )}
                    </div>
                  );
                })}
              </div>
            </motion.div>
            <p className="mt-3 text-[11px] text-[#6E6E73]">
              {price.sheets} physical sheet{price.sheets === 1 ? "" : "s"} · {settings.copies} cop{settings.copies === 1 ? "y" : "ies"}
            </p>
          </div>
          <PriceCard price={price} />
        </div>
      </div>
    </StepShell>
  );
}

function gridStyle(pagesPerSheet: number) {
  const columns = pagesPerSheet === 1 ? 1 : pagesPerSheet <= 4 ? 2 : pagesPerSheet <= 9 ? 3 : 4;
  const rows = Math.ceil(pagesPerSheet / columns);
  return {
    gridTemplateColumns: `repeat(${columns}, minmax(0, 1fr))`,
    gridTemplateRows: `repeat(${rows}, minmax(0, 1fr))`,
  };
}
