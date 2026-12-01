import { createFileRoute } from "@tanstack/react-router";
import { SpecialFeaturesOverview } from "@/components/clipboard/SpecialFeaturesOverview";
import { OperatorHeader } from "@/components/shell/operator-shell";

export const Route = createFileRoute("/operator/special-features")({
  head: () => ({
    meta: [
      { title: "Special Features — Print Hub" },
      {
        name: "description",
        content: "Explore Print Hub Special Features including Floating Clipboard Manager.",
      },
    ],
  }),
  component: OperatorSpecialFeaturesPage,
});

function OperatorSpecialFeaturesPage() {
  return (
    <div className="mx-auto w-full max-w-6xl px-4 pt-6 md:px-8 md:pt-10 pb-16">
      <OperatorHeader
        title="Special Features"
        subtitle="Exclusive desktop productivity utilities powered by Print Hub Membership"
      />
      <div className="mt-6">
        <SpecialFeaturesOverview clipboardPath="/operator/clipboard" />
      </div>
    </div>
  );
}
