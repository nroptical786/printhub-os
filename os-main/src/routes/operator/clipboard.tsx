import { createFileRoute } from "@tanstack/react-router";
import { FloatingClipboardPortal } from "@/components/clipboard/FloatingClipboardPortal";
import { OperatorHeader } from "@/components/shell/operator-shell";

export const Route = createFileRoute("/operator/clipboard")({
  head: () => ({
    meta: [
      { title: "Floating Clipboard Manager — Special Features — Print Hub" },
      {
        name: "description",
        content:
          "Download and manage the Print Hub Windows Desktop Companion & Floating Clipboard Manager.",
      },
    ],
  }),
  component: OperatorClipboardPage,
});

function OperatorClipboardPage() {
  return (
    <div className="mx-auto w-full max-w-6xl px-4 pt-6 md:px-8 md:pt-10 pb-16">
      <OperatorHeader
        title="Special Features"
        subtitle="Windows Desktop Companion & cross-app Floating Clipboard Manager"
      />
      <div className="mt-6">
        <FloatingClipboardPortal />
      </div>
    </div>
  );
}
