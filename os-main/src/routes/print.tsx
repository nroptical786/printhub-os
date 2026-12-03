import { createFileRoute } from "@tanstack/react-router";

import { ConnectingStep } from "@/components/print/connecting-step";
import { EditorStep } from "@/components/print/editor-step";
import { PaymentStep } from "@/components/print/payment-step";
import { PinStep } from "@/components/print/pin-step";
import { PreviewStep } from "@/components/print/preview-step";
import { ProcessingStep } from "@/components/print/processing-step";
import { ReceiptStep } from "@/components/print/receipt-step";
import { SettingsStep } from "@/components/print/settings-step";
import { StatusStep } from "@/components/print/status-step";
import { UploadStep } from "@/components/print/upload-step";
import { usePrintSession } from "@/lib/print/store";

const title = "Print documents — SkipPrint";
const description =
  "Enter your shop PIN, upload documents, adjust print settings with live pricing, pay cash at the counter and track your job in realtime.";

export const Route = createFileRoute("/print")({
  head: () => ({
    meta: [
      { title },
      { name: "description", content: description },
      { property: "og:title", content: title },
      { property: "og:description", content: description },
    ],
  }),
  component: PrintPage,
});

function PrintPage() {
  const { step } = usePrintSession();

  return (
    <div key={step} className="animate-in fade-in duration-200">
      {step === "pin" && <PinStep />}
      {step === "connecting" && <ConnectingStep />}
      {step === "upload" && <UploadStep />}
      {step === "processing" && <ProcessingStep />}
      {step === "preview" && <PreviewStep />}
      {step === "editor" && <EditorStep />}
      {step === "settings" && <SettingsStep />}
      {step === "payment" && <PaymentStep />}
      {step === "receipt" && <ReceiptStep />}
      {step === "status" && <StatusStep />}
    </div>
  );
}
