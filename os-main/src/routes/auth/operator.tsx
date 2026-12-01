import { createFileRoute, redirect } from "@tanstack/react-router";

export const Route = createFileRoute("/auth/operator")({
  beforeLoad: () => {
    throw redirect({ to: "/auth" });
  },
});
