import { createFileRoute, Outlet } from "@tanstack/react-router";

import { OperatorShell } from "@/components/shell/operator-shell";
import { RequireRole } from "@/components/shell/require-role";
import { OperatorProvider } from "@/lib/operator/store";

export const Route = createFileRoute("/operator")({
  component: OperatorLayout,
});

function OperatorLayout() {
  return (
    <RequireRole role="operator">
      <OperatorProvider>
        <OperatorShell>
          {/* Required: nested operator routes render here. */}
          <Outlet />
        </OperatorShell>
      </OperatorProvider>
    </RequireRole>
  );
}
