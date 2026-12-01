import { createFileRoute, redirect } from "@tanstack/react-router";

export const Route = createFileRoute("/orders")({
  beforeLoad: () => {
    try {
      if (typeof window !== "undefined") {
        const raw = window.localStorage.getItem("shopos.demo.session.v2");
        if (raw) {
          const session = JSON.parse(raw);
          if (session?.role === "admin") throw redirect({ to: "/admin" });
          if (session?.role === "operator") throw redirect({ to: "/operator/jobs" });
          if (session?.role === "staff") throw redirect({ to: "/staff/queue" });
        }
      }
    } catch (e: any) {
      if (e?.isRedirect) throw e;
    }
    throw redirect({ to: "/profile" });
  },
  component: () => null,
});
