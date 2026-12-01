import { createFileRoute } from "@tanstack/react-router";
import { FloatingClipboardPortal } from "@/components/clipboard/FloatingClipboardPortal";
import { AdminHeader } from "@/components/shell/admin-shell";

export const Route = createFileRoute("/admin/clipboard")({
  head: () => ({
    meta: [
      { title: "Floating Clipboard Manager — Master Admin — Print Hub" },
      {
        name: "description",
        content: "Manage Floating Clipboard Manager Windows Desktop Companion & device licensing.",
      },
    ],
  }),
  component: AdminClipboardPage,
});

function AdminClipboardPage() {
  return (
    <div className="mx-auto w-full max-w-6xl px-4 pt-6 md:px-8 md:pt-10 pb-16">
      <AdminHeader
        title="Special Features"
        subtitle="Floating Clipboard Manager & Windows Companion Licensing"
      />
      <div className="mt-6">
        <FloatingClipboardPortal />
      </div>
    </div>
  );
}
