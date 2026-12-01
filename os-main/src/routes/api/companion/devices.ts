import { createFileRoute } from "@tanstack/react-router";
import type {} from "@tanstack/react-start";
import { listUserDevices } from "@/lib/companion/license-server";

export const Route = createFileRoute("/api/companion/devices")({
  server: {
    handlers: {
      GET: async ({ request }) => {
        const url = new URL(request.url);
        const userId = url.searchParams.get("userId")?.trim();
        if (!userId) {
          return Response.json({ ok: false, error: "userId is required" }, { status: 400 });
        }
        const data = await listUserDevices(userId);
        return Response.json({ ok: true, ...data }, { headers: { "Cache-Control": "no-store" } });
      },
    },
  },
});
