import { useState } from "react";
import { Loader2 } from "lucide-react";
import { Banknote, CreditCard, Smartphone, Wallet } from "lucide-react";
import { toast } from "sonner";

import { StepShell } from "@/components/print/step-shell";
import { PriceCard } from "@/components/print/settings-step";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { calculatePrice, formatINR } from "@/lib/print/pricing";
import { usePrintSession } from "@/lib/print/store";

export function PaymentStep() {
  const { files, settings, shop, goTo, createReceipt } = usePrintSession();
  const price = calculatePrice(files, settings, shop);
  const [confirmed, setConfirmed] = useState(false);
  const [sending, setSending] = useState(false);

  return (
    <StepShell
      step="payment"
      title="Payment"
      subtitle="Pay cash at the shop counter"
      onBack={() => goTo("settings")}
      footer={
        <Button
          variant="hero"
          size="xl"
          className="w-full"
          disabled={!confirmed || sending}
          onClick={async () => {
            setSending(true);
            try {
              await createReceipt(price.total, { paymentMethod: "cash" });
            } catch (err) {
              toast.error(err instanceof Error ? err.message : "Could not submit job");
            } finally {
              setSending(false);
            }
          }}
        >
          {sending ? <Loader2 className="animate-spin" /> : null}
          {sending ? "Sending job to the shop" : `Confirm & send job · ${formatINR(price.total)}`}
        </Button>
      }
    >
      <div className="grid gap-4 lg:grid-cols-2">
        <div className="surface-card p-6">
          <p className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
            Order summary
          </p>
          <h2 className="mt-2 text-xl font-extrabold">{shop?.name}</h2>
          <p className="text-sm text-muted-foreground">{shop?.area}</p>
          <dl className="mt-5 space-y-2 text-sm">
            {[
              ["Documents", String(files.length)],
              ["Pages", String(price.totalPages)],
              ["Copies", String(settings.copies)],
              ["Paper", `${settings.paperSize} · ${settings.orientation}`],
              ["Mode", settings.colorMode === "bw" ? "Black & White" : "Color"],
              ["Sides", settings.sides === "single" ? "Single sided" : "Double sided"],
            ].map(([label, value]) => (
              <div key={label} className="flex justify-between">
                <dt className="text-muted-foreground">{label}</dt>
                <dd className="font-semibold">{value}</dd>
              </div>
            ))}
          </dl>
        </div>

        <div className="space-y-4">
          <div className="surface-card p-5">
            <p className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
              Payment method
            </p>
            <div className="mt-3 space-y-2">
              <div className="gradient-primary flex items-center gap-3 rounded-3xl px-4 py-4 text-primary-foreground shadow-glow">
                <Banknote className="size-5" />
                <span className="flex-1 text-sm font-bold">Cash at counter</span>
                <span className="rounded-full bg-primary-foreground/20 px-2.5 py-1 text-[11px] font-bold">
                  Available
                </span>
              </div>
              {[
                { icon: Smartphone, label: "UPI" },
                { icon: CreditCard, label: "Card" },
                { icon: Wallet, label: "Wallet" },
              ].map((method) => (
                <div
                  key={method.label}
                  aria-disabled="true"
                  className="glass flex items-center gap-3 rounded-3xl px-4 py-4 opacity-60"
                >
                  <method.icon className="size-5 text-muted-foreground" />
                  <span className="flex-1 text-sm font-semibold">{method.label}</span>
                  <span className="rounded-full bg-muted px-2.5 py-1 text-[11px] font-bold text-muted-foreground">
                    Coming soon
                  </span>
                </div>
              ))}
            </div>

            <label className="mt-4 flex cursor-pointer items-start gap-3 rounded-3xl bg-primary-soft/50 px-4 py-3.5">
              <Checkbox
                checked={confirmed}
                onCheckedChange={(checked) => setConfirmed(checked === true)}
                className="mt-0.5"
              />
              <span className="text-xs font-medium leading-relaxed">
                I confirm my print settings are correct and I will pay {formatINR(price.total)} in
                cash when collecting at {shop?.name ?? "the shop"}.
              </span>
            </label>
          </div>

          <PriceCard price={price} />
        </div>
      </div>
    </StepShell>
  );
}
