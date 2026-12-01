import { createFileRoute } from "@tanstack/react-router";
import { SpecialFeaturesOverview } from "@/components/clipboard/SpecialFeaturesOverview";
import { AdminHeader } from "@/components/shell/admin-shell";

export const Route = createFileRoute("/admin/special-features")({
  head: () => ({
    meta: [
      { title: "Special Features — Master Admin — Print Hub" },
      {
        name: "description",
        content: "Explore Print Hub Special Features including Floating Clipboard Manager.",
      },
    ],
  }),
  component: AdminSpecialFeaturesPage,
});

function AdminSpecialFeaturesPage() {
  return (
    <div className="mx-auto w-full max-w-6xl px-4 pt-6 md:px-8 md:pt-10 pb-16">
      <AdminHeader
        title="Special Features"
        subtitle="Exclusive desktop productivity utilities powered by Print Hub Membership"
      />
      <div className="mt-6">
        <SpecialFeaturesOverview clipboardPath="/admin/clipboard" />
      </div>
    </div>
  );
}
