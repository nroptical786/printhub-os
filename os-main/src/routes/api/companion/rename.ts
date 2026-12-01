import { createFileRoute } from "@tanstack/react-router";
import type {} from "@tanstack/react-start";
import { z } from "zod";
import { renameUserDevice } from "@/lib/companion/license-server";

const RenameSchema = z.object({
  userId: z.string().min(1),
  deviceId: z.string().min(1),
  deviceName: z.string().min(1).max(80),
});

export const Route = createFileRoute("/api/companion/rename")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        try {
          const body = await request.json();
          const parsed = RenameSchema.safeParse(body);
          if (!parsed.success) {
            return Response.json({ ok: false, error: "Invalid rename payload" }, { status: 400 });
          }

          const result = await renameUserDevice(
            parsed.data.userId,
            parsed.data.deviceId,
            parsed.data.deviceName,
          );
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
