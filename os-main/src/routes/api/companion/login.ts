import { createFileRoute } from "@tanstack/react-router";
import type {} from "@tanstack/react-start";
import { z } from "zod";
import { authenticateCompanionUser } from "@/lib/companion/license-server";

const LoginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(1),
  deviceId: z.string().min(6).max(128),
  deviceName: z.string().min(1).max(120),
  osPlatform: z.string().max(64).optional(),
  appVersion: z.string().max(32).optional(),
});

export const Route = createFileRoute("/api/companion/login")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        try {
          const body = await request.json();
          const parsed = LoginSchema.safeParse(body);
          if (!parsed.success) {
            return Response.json(
              { ok: false, error: "Invalid login payload", issues: parsed.error.issues },
              { status: 400 },
            );
          }

          const result = await authenticateCompanionUser(parsed.data);
          if (!result.ok) {
            return Response.json({ ok: false, error: result.error }, { status: result.status });
          }

          return Response.json(result, {
            status: 200,
            headers: { "Cache-Control": "no-store" },
          });
        } catch {
          return Response.json({ ok: false, error: "Malformed request body" }, { status: 400 });
        }
      },
    },
  },
});
