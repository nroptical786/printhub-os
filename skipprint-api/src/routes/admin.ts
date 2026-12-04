import type { FastifyInstance } from "fastify";
import { z } from "zod";
import { query } from "../db/pool.js";
import { requireRoles, recordAuditLog } from "../lib/auth-middleware.js";
import { hashSecret, randomToken } from "../lib/security.js";

export async function adminRoutes(app: FastifyInstance) {
  const adminOnly = requireRoles("admin");

  app.get("/api/admin/overview", { preHandler: adminOnly }, async (_req, reply) => {
    const [shopsRes, jobsRes, printersRes] = await Promise.all([
      query<{ id: string; name: string; city: string; plan_tier: string; state: string; created_at: string }>(
        `SELECT id, name, city, plan_tier, state, created_at FROM shops ORDER BY created_at DESC`,
      ),
      query<{ count: string; revenue: string }>(
        `SELECT COUNT(*)::text AS count, COALESCE(SUM(total), 0)::text AS revenue
         FROM jobs WHERE created_at >= date_trunc('day', now())`,
      ),
      query<{ count: string }>(`SELECT COUNT(*)::text AS count FROM printers`),
    ]);

    const planPrices: Record<string, number> = { starter: 499, growth: 1299, enterprise: 3499 };
    const mrr = shopsRes.rows
      .filter((s) => s.state === "active")
      .reduce((acc, s) => acc + (planPrices[s.plan_tier] ?? 0), 0);

    return reply.send({
      ok: true,
      totals: {
        shops: shopsRes.rows.length,
        activeShops: shopsRes.rows.filter((s) => s.state === "active").length,
        mrr,
        jobsToday: Number(jobsRes.rows[0]?.count ?? 0),
        revenueToday: Number(jobsRes.rows[0]?.revenue ?? 0),
        printers: Number(printersRes.rows[0]?.count ?? 0),
      },
      shops: shopsRes.rows,
    });
  });

  app.get("/api/admin/shops", { preHandler: adminOnly }, async (_req, reply) => {
    const res = await query(
      `SELECT id, slug, name, area, city, owner_name, owner_email, plan_tier, state, open, accepting_jobs,
              estimated_minutes, qr_enabled, renews_on, created_at
       FROM shops ORDER BY created_at DESC`,
    );
    return reply.send({ ok: true, shops: res.rows });
  });

  app.post("/api/admin/shops", { preHandler: adminOnly }, async (request, reply) => {
    const body = z
      .object({
        name: z.string().min(2).max(120),
        area: z.string().max(120).default(""),
        city: z.string().min(2).max(80),
        ownerName: z.string().min(2).max(80),
        ownerEmail: z.string().email(),
        ownerPassword: z.string().min(8),
        planTier: z.enum(["starter", "growth", "enterprise"]).default("starter"),
      })
      .parse(request.body);

    const slug = `${body.name.toLowerCase().replace(/[^a-z0-9]+/g, "-")}-${randomToken(3).toLowerCase()}`;
    const pin = String(Math.floor(1000 + Math.random() * 9000));
    const pinHash = await hashSecret(pin);
    const qrToken = randomToken(24);

    const shopRes = await query<{ id: string }>(
      `INSERT INTO shops (slug, name, area, city, pin_hash, pin_last4, qr_token, owner_name, owner_email, plan_tier, state)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, 'active')
       RETURNING id`,
      [slug, body.name.trim(), body.area, body.city, pinHash, pin, qrToken, body.ownerName, body.ownerEmail.toLowerCase(), body.planTier],
    );
    const shopId = shopRes.rows[0]!.id;

    const passHash = await hashSecret(body.ownerPassword);
    const userRes = await query<{ id: string }>(
      `INSERT INTO users (email, password_hash, name, role, role_title, shop_id, must_change_password, permissions)
       VALUES ($1, $2, $3, 'operator', 'Shop Owner', $4, true, ARRAY['pdf_tools','photo_studio','pvc_id','design_studio','image_tools','quick_services','print_queue'])
       RETURNING id`,
      [body.ownerEmail.toLowerCase(), passHash, body.ownerName, shopId],
    );

    const maxDevices = body.planTier === "enterprise" ? 15 : body.planTier === "growth" ? 5 : 2;
    await query(
      `INSERT INTO companion_memberships (user_id, plan_tier, status, max_devices, period_ends_at)
       VALUES ($1, $2, 'active', $3, now() + interval '30 days')`,
      [userRes.rows[0]!.id, body.planTier, maxDevices],
    );

    await recordAuditLog({
      actorUserId: request.authUser!.sub,
      shopId,
      action: "admin.create_shop",
      entityType: "shop",
      entityId: shopId,
    });

    return reply.code(201).send({ ok: true, shopId, slug, initialPin: pin });
  });

  app.patch("/api/admin/shops/:id", { preHandler: adminOnly }, async (request, reply) => {
    const { id } = request.params as { id: string };
    const body = z
      .object({
        state: z.enum(["active", "trial", "suspended"]).optional(),
        planTier: z.enum(["starter", "growth", "enterprise"]).optional(),
      })
      .parse(request.body);

    await query(
      `UPDATE shops
       SET state = COALESCE($1, state),
           plan_tier = COALESCE($2, plan_tier),
           updated_at = now()
       WHERE id = $3`,
      [body.state ?? null, body.planTier ?? null, id],
    );

    await recordAuditLog({
      actorUserId: request.authUser!.sub,
      shopId: id,
      action: "admin.update_shop",
      entityType: "shop",
      entityId: id,
      metadata: body,
    });

    return reply.send({ ok: true });
  });

  app.get("/api/admin/audit-logs", { preHandler: adminOnly }, async (_req, reply) => {
    const res = await query(
      `SELECT id, actor_user_id, shop_id, action, entity_type, entity_id, metadata, created_at
       FROM audit_logs ORDER BY created_at DESC LIMIT 100`,
    );
    return reply.send({ ok: true, logs: res.rows });
  });
}
