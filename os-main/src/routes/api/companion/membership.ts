import { createFileRoute } from "@tanstack/react-router";
import type {} from "@tanstack/react-start";
import { z } from "zod";
import { updateMembershipStatus } from "@/lib/companion/license-server";

const UpdateMembershipSchema = z.object({
  userId: z.string().min(1),
  planTier: z.enum(["none", "starter", "growth", "enterprise"]).optional(),
  status: z.enum(["active", "trial", "cancelled_active", "expired", "suspended", "no_membership"]),
  periodEndsAt: z.string().nullable().optional(),
});

export const Route = createFileRoute("/api/companion/membership")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        try {
          const body = await request.json();
          const parsed = UpdateMembershipSchema.safeParse(body);
          if (!parsed.success) {
            return Response.json(
              { ok: false, error: "Invalid membership payload" },
              { status: 400 },
            );
          }

          const result = await updateMembershipStatus(parsed.data);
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
