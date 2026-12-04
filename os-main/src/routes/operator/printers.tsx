import { createFileRoute, redirect } from "@tanstack/react-router";

// Printer management is now integrated directly inside Print Queue -> Print Settings
export const Route = createFileRoute("/operator/printers")({
  beforeLoad: () => {
    throw redirect({ to: "/operator/jobs" });
  },
});
