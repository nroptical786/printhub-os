import { createFileRoute, Outlet } from "@tanstack/react-router";

import { AdminShell } from "@/components/shell/admin-shell";
import { RequireRole } from "@/components/shell/require-role";
import { AdminProvider } from "@/lib/admin/store";

export const Route = createFileRoute("/admin")({
  component: AdminLayout,
});

function AdminLayout() {
  return (
    <RequireRole role="admin">
      <AdminProvider>
        <AdminShell>
          {/* Required: nested admin routes render here. */}
          <Outlet />
        </AdminShell>
      </AdminProvider>
    </RequireRole>
  );
}
