import { createFileRoute } from "@tanstack/react-router";
import { Sparkles } from "lucide-react";
import { FloatingClipboardPortal } from "@/components/clipboard/FloatingClipboardPortal";

export const Route = createFileRoute("/staff/clipboard")({
  head: () => ({
    meta: [
      { title: "Floating Clipboard Manager — Staff Console — Print Hub" },
      {
        name: "description",
        content: "Access the Print Hub Floating Clipboard Manager Windows Companion.",
      },
    ],
  }),
  component: StaffClipboardPage,
});

function StaffClipboardPage() {
  return (
    <div className="mx-auto w-full max-w-6xl px-4 pt-6 md:px-8 md:pt-10 pb-16 space-y-6">
      <header className="surface-card flex flex-wrap items-center justify-between gap-4 p-6 shadow-soft">
        <div>
          <div className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-amber-600">
            <Sparkles className="size-4" /> Special Features
          </div>
          <h1 className="mt-1 text-2xl font-extrabold tracking-tight md:text-3xl">
            Floating Clipboard Manager
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Cross-app Windows Desktop Companion for Copy, Images, and Pinned counter workflows.
          </p>
        </div>
      </header>

      <FloatingClipboardPortal />
    </div>
  );
}
