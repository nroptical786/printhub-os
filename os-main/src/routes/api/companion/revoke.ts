import { createFileRoute } from "@tanstack/react-router";
import type {} from "@tanstack/react-start";
import { z } from "zod";
import { revokeUserDevice } from "@/lib/companion/license-server";

const RevokeSchema = z.object({
  userId: z.string().min(1),
  deviceId: z.string().min(1),
});

export const Route = createFileRoute("/api/companion/revoke")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        try {
          const body = await request.json();
          const parsed = RevokeSchema.safeParse(body);
          if (!parsed.success) {
            return Response.json({ ok: false, error: "Invalid revoke payload" }, { status: 400 });
          }

          const result = await revokeUserDevice(parsed.data.userId, parsed.data.deviceId);
          if (!result.ok) {
            return Response.json({ ok: false, error: result.error }, { status: 404 });
          }

          return Response.json(result, { headers: { "Cache-Control": "no-store" } });
        } catch {
          return Response.json({ ok: false, error: "Malformed request" }, { status: 400 });
        }
      },
    },
  },
});
