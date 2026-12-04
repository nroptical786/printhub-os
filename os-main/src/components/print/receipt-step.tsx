import { motion } from "motion/react";
import { Check, Download, Share2 } from "lucide-react";
import { toast } from "sonner";

import { StepShell } from "@/components/print/step-shell";
import { Button } from "@/components/ui/button";
import { calculatePrice, formatINR } from "@/lib/print/pricing";
import { usePrintSession } from "@/lib/print/store";

export function ReceiptStep() {
  const { receipt, shop, files, settings, goTo } = usePrintSession();
  const price = calculatePrice(files, settings, shop);

  if (!receipt) {
    return (
      <StepShell step="receipt" title="Receipt" onBack={() => goTo("payment")}>
        <div className="surface-card p-10 text-center text-sm font-semibold">
          No receipt yet. Complete payment to generate one.
        </div>
      </StepShell>
    );
  }

  const issued = receipt;

  const lines = [
    ["Job number", receipt.jobNumber],
    ["Customer token", receipt.token],
    ["Shop", shop?.name ?? "—"],
    ["Date", new Date(receipt.createdAt).toLocaleString("en-IN")],
    ["Pages", String(price.totalPages)],
    ["Copies", String(settings.copies)],
    ["Payment method", "Cash at counter"],
    ["Estimated time", `${shop?.estimatedMinutes ?? 10} minutes`],
  ] as const;

  function downloadReceipt() {
    const body = [
      "SKIPPRINT TAX INVOICE / RECEIPT",
      receipt?.invoiceNumber ? `Invoice: ${receipt.invoiceNumber}` : "",
      ...lines.map(([label, value]) => `${label}: ${value}`),
      `Subtotal: ${formatINR(price.subtotal)}`,
      `GST: ${formatINR(price.gst)}`,
      `Total: ${formatINR(issued.total)}`,
      "Payment Status: Pending Counter Cash Collection",
      "SkipPrint · Built by Ibrahim Labs",
    ]
      .filter(Boolean)
      .join("\n");
    const url = URL.createObjectURL(new Blob([body], { type: "text/plain" }));
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = `${issued.jobNumber}-receipt.txt`;
    anchor.click();
    URL.revokeObjectURL(url);
    toast.success("Receipt downloaded");
  }

  async function shareReceipt() {
    const text = `SkipPrint job ${issued.jobNumber} · token ${issued.token} · ${formatINR(issued.total)}`;
    if (navigator.share) {
      try {
        await navigator.share({ title: "SkipPrint receipt", text });
        return;
      } catch {
        /* user dismissed */
      }
    }
    await navigator.clipboard.writeText(text);
    toast.success("Receipt copied to clipboard");
  }

  return (
    <StepShell
      step="receipt"
      title="Job submitted"
      subtitle={`Token ${receipt.token}`}
      footer={
        <Button variant="hero" size="xl" className="w-full" onClick={() => goTo("status")}>
          Track live status
        </Button>
      }
    >
      <div className="mx-auto max-w-lg">
        <motion.div
          initial={{ scale: 0.6, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ type: "spring", stiffness: 280, damping: 18 }}
          className="mx-auto flex size-24 items-center justify-center rounded-4xl bg-success text-success-foreground shadow-float"
        >
          <Check className="size-12" strokeWidth={3} />
        </motion.div>
        <h2 className="mt-6 text-center text-2xl font-extrabold">Sent to the shop</h2>
        <p className="mt-1 text-center text-sm text-muted-foreground">
          Show your token at the counter to collect the prints.
        </p>

        <div className="surface-card mt-6 p-6">
          <dl className="space-y-2.5 text-sm">
            {lines.map(([label, value]) => (
              <div key={label} className="flex justify-between gap-4">
                <dt className="text-muted-foreground">{label}</dt>
                <dd className="text-right font-semibold">{value}</dd>
              </div>
            ))}
          </dl>
          <div className="mt-5 flex items-end justify-between border-t border-border/60 pt-4">
            <span className="text-sm font-bold">Total paid at counter</span>
            <span className="text-2xl font-extrabold tabular-nums text-gradient">
              {formatINR(receipt.total)}
            </span>
          </div>
        </div>

        <div className="mt-4 flex gap-2">
          <Button variant="glass" size="lg" className="flex-1" onClick={downloadReceipt}>
            <Download />
            Download
          </Button>
          <Button variant="glass" size="lg" className="flex-1" onClick={() => void shareReceipt()}>
            <Share2 />
            Share
          </Button>
        </div>
      </div>
    </StepShell>
  );
}
