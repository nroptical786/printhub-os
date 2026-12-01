import { createFileRoute } from "@tanstack/react-router";
import type {} from "@tanstack/react-start";
import { verifyCompanionLicense } from "@/lib/companion/license-server";

export const Route = createFileRoute("/api/companion/verify")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        const authHeader = request.headers.get("authorization") || "";
        const token = authHeader.startsWith("Bearer ") ? authHeader.slice(7).trim() : "";
        if (!token) {
          return Response.json({ ok: false, error: "Missing Bearer token" }, { status: 401 });
        }

        const result = await verifyCompanionLicense(token);
        if (!result.ok) {
          return Response.json({ ok: false, error: result.error }, { status: result.status });
        }

        return Response.json(result, {
          status: 200,
          headers: { "Cache-Control": "no-store" },
        });
      },
    },
  },
});
