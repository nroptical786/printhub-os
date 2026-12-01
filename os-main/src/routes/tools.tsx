import { createFileRoute, redirect } from "@tanstack/react-router";

export const Route = createFileRoute("/tools")({
  beforeLoad: () => {
    try {
      if (typeof window !== "undefined") {
        const raw = window.localStorage.getItem("shopos.demo.session.v2");
        if (raw) {
          const session = JSON.parse(raw);
          if (session?.role === "admin") throw redirect({ to: "/admin/tools" });
          if (session?.role === "operator") throw redirect({ to: "/operator/tools" });
          if (session?.role === "staff") throw redirect({ to: "/staff/tools" });
        }
      }
    } catch (e: any) {
      if (e?.isRedirect) throw e;
    }
    throw redirect({ to: "/auth" });
  },
  component: () => null,
});
