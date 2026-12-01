import { createFileRoute } from "@tanstack/react-router";
import type {} from "@tanstack/react-start";
import { z } from "zod";
import { refreshCompanionToken } from "@/lib/companion/license-server";

const RefreshSchema = z.object({
  refreshToken: z.string().min(10),
});

export const Route = createFileRoute("/api/companion/refresh")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        try {
          const body = await request.json();
          const parsed = RefreshSchema.safeParse(body);
          if (!parsed.success) {
            return Response.json(
              { ok: false, error: "Invalid refresh token payload" },
              { status: 400 },
            );
          }

          const result = await refreshCompanionToken(parsed.data.refreshToken);
          if (!result.ok) {
            return Response.json({ ok: false, error: result.error }, { status: result.status });
          }

          return Response.json(result, {
            status: 200,
            headers: { "Cache-Control": "no-store" },
          });
        } catch {
          return Response.json({ ok: false, error: "Malformed request" }, { status: 400 });
        }
      },
    },
  },
});
