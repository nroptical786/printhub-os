import { createFileRoute, Outlet } from "@tanstack/react-router";

import { RequireRole } from "@/components/shell/require-role";
import { StaffShell } from "@/components/shell/staff-shell";
import { OperatorProvider } from "@/lib/operator/store";

export const Route = createFileRoute("/staff")({
  component: StaffLayout,
});

function StaffLayout() {
  return (
    <RequireRole role="staff">
      <OperatorProvider>
        <StaffShell>
          <Outlet />
        </StaffShell>
      </OperatorProvider>
    </RequireRole>
  );
}
