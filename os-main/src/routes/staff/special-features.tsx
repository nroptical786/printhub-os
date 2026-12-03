import { createFileRoute } from "@tanstack/react-router";
import { Sparkles } from "lucide-react";
import { SpecialFeaturesOverview } from "@/components/clipboard/SpecialFeaturesOverview";

export const Route = createFileRoute("/staff/special-features")({
  head: () => ({
    meta: [
      { title: "Special Features — Staff Console — SkipPrint" },
      {
        name: "description",
        content: "Explore SkipPrint Special Features including Floating Clipboard Manager.",
      },
    ],
  }),
  component: StaffSpecialFeaturesPage,
});

function StaffSpecialFeaturesPage() {
  return (
    <div className="mx-auto w-full max-w-6xl px-4 pt-6 md:px-8 md:pt-10 pb-16 space-y-6">
      <header className="surface-card flex flex-wrap items-center justify-between gap-4 p-6 shadow-soft">
        <div>
          <div className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-primary">
            <Sparkles className="size-4" /> Special Features
          </div>
          <h1 className="mt-1 text-2xl font-extrabold tracking-tight md:text-3xl">
            Special Features
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Exclusive desktop productivity utilities powered by SkipPrint Membership.
          </p>
        </div>
      </header>
      <SpecialFeaturesOverview clipboardPath="/staff/clipboard" />
    </div>
  );
}
