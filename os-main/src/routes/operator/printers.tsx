import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { Droplet, FileStack, Info, Plus, Power, RotateCcw, Trash2 } from "lucide-react";
import { motion } from "motion/react";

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
import { Switch } from "@/components/ui/switch";
import { useOperator } from "@/lib/operator/store";
import type { PrinterState } from "@/lib/operator/types";
import { cn } from "@/lib/utils";

const title = "Printer management — Shop OS operator";
const description =
  "Add printers, monitor paper and toner levels, take devices offline, run a test print and clear queues across the shop.";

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

const stateTone: Record<PrinterState, string> = {
  idle: "bg-primary-soft text-primary",
  printing: "bg-emerald-500/15 text-emerald-600",
  offline: "bg-muted text-muted-foreground",
  error: "bg-destructive/15 text-destructive",
};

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

function AddPrinterDialog() {
  const { addPrinter } = useOperator();
  const [open, setOpen] = useState(false);
  const [name, setName] = useState("");
  const [model, setModel] = useState("");
  const [color, setColor] = useState(false);
  const [saving, setSaving] = useState(false);

  const submit = async () => {
    if (!name.trim()) return;
    setSaving(true);
    await addPrinter({ name: name.trim(), model: model.trim(), supportsColor: color });
    setSaving(false);
    setName("");
    setModel("");
    setColor(false);
    setOpen(false);
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button variant="hero" size="sm">
          <Plus /> Add printer
        </Button>
      </DialogTrigger>
      <DialogContent className="rounded-4xl">
        <DialogHeader>
          <DialogTitle>Add a printer</DialogTitle>
          <DialogDescription>
            Browsers cannot discover printers directly, so add each device manually. Printing itself
            still goes through your system print dialog.
          </DialogDescription>
        </DialogHeader>
        <div className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="printer-name">Printer name</Label>
            <Input
              id="printer-name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Counter Laser 1"
              className="h-12 rounded-3xl"
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="printer-model">Model</Label>
            <Input
              id="printer-model"
              value={model}
              onChange={(e) => setModel(e.target.value)}
              placeholder="HP LaserJet M1136"
              className="h-12 rounded-3xl"
            />
          </div>
          <div className="flex items-center justify-between rounded-3xl bg-primary-soft/60 px-4 py-3">
            <div>
              <p className="text-sm font-bold">Colour capable</p>
              <p className="text-xs text-muted-foreground">Enable for colour printing jobs</p>
            </div>
            <Switch checked={color} onCheckedChange={setColor} aria-label="Colour capable" />
          </div>
        </div>
        <DialogFooter>
          <Button variant="hero" onClick={() => void submit()} disabled={saving || !name.trim()}>
            {saving ? "Adding…" : "Add printer"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

function OperatorPrinters() {
  const { printers, setPrinterState, removePrinter } = useOperator();

  return (
    <div className="mx-auto w-full max-w-5xl px-4 pt-6 md:px-8 md:pt-10">
      <OperatorHeader
        title="Printer management"
        subtitle="Device health and availability"
        action={<AddPrinterDialog />}
      />

      <p className="glass mt-5 flex items-start gap-3 rounded-4xl p-4 text-xs text-muted-foreground shadow-soft">
        <Info className="mt-0.5 size-4 shrink-0 text-primary" />
        <span>
          <strong className="text-foreground">Simulated Demo Printer Environment:</strong> Paper
          levels, toner meters, and device queues are simulated in this browser demo. Connecting to
          physical printers requires a local desktop print bridge.
        </span>
      </p>

      <div className="mt-4 grid gap-3 md:grid-cols-2">
        {printers.length === 0 && (
          <p className="glass rounded-4xl p-6 text-sm text-muted-foreground md:col-span-2">
            No printers registered yet. Add your first device to start tracking supplies.
          </p>
        )}
            {printers.map((printer) => (
              <article key={printer.id} className="glass rounded-4xl p-5 shadow-soft">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <h2 className="text-base font-bold">{printer.name}</h2>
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
                  <Button variant="ghost" size="sm" onClick={() => window.print()}>
                    <FileStack /> Test print
                  </Button>
                  <Button variant="ghost" size="sm" onClick={() => setPrinterState(printer.id, "idle")}>
                    <RotateCcw /> Clear queue
                  </Button>
                  <Button
                    variant="ghost"
                    size="sm"
                    className="ml-auto text-destructive"
                    onClick={() => removePrinter(printer.id)}
                    aria-label={`Remove ${printer.name}`}
                  >
                    <Trash2 />
                  </Button>
                </div>
          </article>
        ))}
      </div>
    </div>
  );
}
