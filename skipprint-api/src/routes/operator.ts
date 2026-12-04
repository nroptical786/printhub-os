import type { FastifyInstance } from "fastify";
import QRCode from "qrcode";
import { z } from "zod";
import { query } from "../db/pool.js";
import { recordAuditLog, requirePermission, requireRoles } from "../lib/auth-middleware.js";
import { hashSecret, randomToken } from "../lib/security.js";
import { getObjectBuffer } from "../lib/storage.js";

const VALID_TRANSITIONS: Record<string, string[]> = {
  received: ["accepted", "rejected"],
  accepted: ["printing", "rejected"],
  printing: ["printed", "rejected"],
  printed: ["completed"],
  completed: [],
  rejected: ["received"],
};

export async function operatorRoutes(app: FastifyInstance) {
  const shopMember = requireRoles("operator", "staff", "admin");
  const operatorOnly = requireRoles("operator", "admin");

  function resolveShopId(request: { authUser?: { shopId: string | null; role: string }; query?: unknown }): string | null {
    const u = request.authUser;
    if (!u) return null;
    if (u.role === "admin") {
      const qShop = (request.query as { shopId?: string } | undefined)?.shopId;
      return qShop || u.shopId;
    }
    return u.shopId;
  }

  // Dashboard KPIs
  app.get("/api/operator/dashboard", { preHandler: shopMember }, async (request, reply) => {
    const shopId = resolveShopId(request);
    if (!shopId) return reply.code(400).send({ ok: false, error: "No shop assigned" });

    const [jobsRes, printersRes, notifRes, shopRes] = await Promise.all([
      query(
        `SELECT j.*, COALESCE(json_agg(json_build_object('id', jf.id, 'name', jf.original_name, 'pages', jf.page_count, 'size', jf.size_bytes))
                FILTER (WHERE jf.id IS NOT NULL), '[]') AS files
         FROM jobs j
         LEFT JOIN job_files jf ON jf.job_id = j.id
         WHERE j.shop_id = $1
         GROUP BY j.id
         ORDER BY j.created_at DESC
         LIMIT 100`,
        [shopId],
      ),
      query(`SELECT * FROM printers WHERE shop_id = $1 ORDER BY is_default DESC, name ASC`, [shopId]),
      query(`SELECT * FROM notifications WHERE shop_id = $1 ORDER BY created_at DESC LIMIT 20`, [shopId]),
      query(
        `SELECT id, slug, name, area, city, open, accepting_jobs, estimated_minutes, gst_rate, gst_enabled, pricing, qr_enabled
         FROM shops WHERE id = $1`,
        [shopId],
      ),
    ]);

    return reply.send({
      ok: true,
      shop: shopRes.rows[0] ?? null,
      jobs: jobsRes.rows,
      printers: printersRes.rows,
      notifications: notifRes.rows,
    });
  });

  // Print Queue listing
  app.get(
    "/api/operator/jobs",
    { preHandler: [shopMember, requirePermission("print_queue")] },
    async (request, reply) => {
      const shopId = resolveShopId(request);
      if (!shopId) return reply.code(400).send({ ok: false, error: "No shop assigned" });

      const res = await query(
        `SELECT j.*, u.name AS assigned_staff_name, p.name AS assigned_printer_name,
                COALESCE(json_agg(json_build_object('id', jf.id, 'name', jf.original_name, 'pages', jf.page_count, 'size', jf.size_bytes, 'mimeType', jf.mime_type))
                FILTER (WHERE jf.id IS NOT NULL), '[]') AS files
         FROM jobs j
         LEFT JOIN users u ON u.id = j.assigned_staff_id
         LEFT JOIN printers p ON p.id = j.assigned_printer_id
         LEFT JOIN job_files jf ON jf.job_id = j.id
         WHERE j.shop_id = $1
         GROUP BY j.id, u.name, p.name
         ORDER BY j.created_at DESC`,
        [shopId],
      );
      return reply.send({ ok: true, jobs: res.rows });
    },
  );

  // Status transition with optimistic locking (prevents concurrent staff overwrites)
  app.patch(
    "/api/operator/jobs/:id/status",
    { preHandler: [shopMember, requirePermission("print_queue")] },
    async (request, reply) => {
      const { id } = request.params as { id: string };
      const shopId = resolveShopId(request);
      const body = z
        .object({
          status: z.enum(["received", "accepted", "printing", "printed", "completed", "rejected"]),
          expectedVersion: z.number().int().optional(),
          note: z.string().max(240).default(""),
        })
        .parse(request.body);

      const cur = await query<{ status: string; version: number; shop_id: string }>(
        `SELECT status, version, shop_id FROM jobs WHERE id = $1`,
        [id],
      );
      const job = cur.rows[0];
      if (!job || (shopId && job.shop_id !== shopId)) {
        return reply.code(404).send({ ok: false, error: "Job not found in this shop" });
      }
      if (body.expectedVersion !== undefined && job.version !== body.expectedVersion) {
        return reply.code(409).send({
          ok: false,
          error: "Job was updated by another staff member. Refresh and try again.",
        });
      }
      const allowed = VALID_TRANSITIONS[job.status] ?? [];
      if (!allowed.includes(body.status)) {
        return reply.code(400).send({
          ok: false,
          error: `Invalid transition from ${job.status} to ${body.status}`,
        });
      }

      const upd = await query(
        `UPDATE jobs SET status = $1, version = version + 1, updated_at = now()
         WHERE id = $2 AND version = $3
         RETURNING *`,
        [body.status, id, job.version],
      );
      if (upd.rowCount === 0) {
        return reply.code(409).send({ ok: false, error: "Concurrent update conflict" });
      }

      await query(
        `INSERT INTO job_status_history (job_id, from_status, to_status, changed_by_user_id, note)
         VALUES ($1, $2, $3, $4, $5)`,
        [id, job.status, body.status, request.authUser!.sub, body.note],
      );
      await recordAuditLog({
        actorUserId: request.authUser!.sub,
        shopId: job.shop_id,
        action: `job.status.${body.status}`,
        entityType: "job",
        entityId: id,
      });
      return reply.send({ ok: true, job: upd.rows[0] });
    },
  );

  // Assign staff or printer
  app.patch(
    "/api/operator/jobs/:id/assign",
    { preHandler: [shopMember, requirePermission("print_queue")] },
    async (request, reply) => {
      const { id } = request.params as { id: string };
      const shopId = resolveShopId(request);
      const body = z
        .object({
          staffId: z.string().uuid().nullable().optional(),
          printerId: z.string().uuid().nullable().optional(),
        })
        .parse(request.body);

      const res = await query(
        `UPDATE jobs
         SET assigned_staff_id = COALESCE($1, assigned_staff_id),
             assigned_printer_id = COALESCE($2, assigned_printer_id),
             updated_at = now()
         WHERE id = $3 AND shop_id = $4
         RETURNING *`,
        [body.staffId ?? null, body.printerId ?? null, id, shopId],
      );
      if (!res.rows[0]) return reply.code(404).send({ ok: false, error: "Job not found" });
      return reply.send({ ok: true, job: res.rows[0] });
    },
  );

  // Confirm Cash at Counter payment
  app.post(
    "/api/operator/jobs/:id/pay-cash",
    { preHandler: [shopMember, requirePermission("print_queue")] },
    async (request, reply) => {
      const { id } = request.params as { id: string };
      const shopId = resolveShopId(request);
      const res = await query(
        `UPDATE jobs SET paid = true, paid_at = now(), paid_by_user_id = $1, updated_at = now()
         WHERE id = $2 AND shop_id = $3 RETURNING *`,
        [request.authUser!.sub, id, shopId],
      );
      if (!res.rows[0]) return reply.code(404).send({ ok: false, error: "Job not found" });

      await query(
        `UPDATE payments SET status = 'confirmed', confirmed_by_user_id = $1, confirmed_at = now() WHERE job_id = $2`,
        [request.authUser!.sub, id],
      );
      await query(`UPDATE invoices SET payment_status = 'confirmed' WHERE job_id = $1`, [id]);
      await recordAuditLog({
        actorUserId: request.authUser!.sub,
        shopId,
        action: "job.pay_cash_confirmed",
        entityType: "job",
        entityId: id,
      });
      return reply.send({ ok: true, job: res.rows[0] });
    },
  );

  // Authorized file download for shop staff/operator
  app.get(
    "/api/operator/jobs/:id/files/:fileId",
    { preHandler: [shopMember, requirePermission("print_queue")] },
    async (request, reply) => {
      const { id, fileId } = request.params as { id: string; fileId: string };
      const shopId = resolveShopId(request);
      const res = await query<{ object_key: string; original_name: string; mime_type: string }>(
        `SELECT object_key, original_name, mime_type FROM job_files
         WHERE id = $1 AND job_id = $2 AND shop_id = $3 LIMIT 1`,
        [fileId, id, shopId],
      );
      const file = res.rows[0];
      if (!file) return reply.code(404).send({ ok: false, error: "File not found" });

      const buf = await getObjectBuffer(file.object_key);
      reply.header("Content-Type", file.mime_type);
      reply.header("Content-Disposition", `attachment; filename="${encodeURIComponent(file.original_name)}"`);
      return reply.send(buf);
    },
  );

  // Print Settings (Shop config, pricing, GST, printers, QR & PIN)
  app.get("/api/operator/settings", { preHandler: shopMember }, async (request, reply) => {
    const shopId = resolveShopId(request);
    if (!shopId) return reply.code(400).send({ ok: false, error: "No shop assigned" });
    const res = await query(
      `SELECT id, slug, name, area, city, open, accepting_jobs, estimated_minutes, gst_rate, gst_enabled,
              pricing, qr_enabled, pin_last4, qr_updated_at, pin_updated_at
       FROM shops WHERE id = $1`,
      [shopId],
    );
    return reply.send({ ok: true, settings: res.rows[0] });
  });

  app.patch("/api/operator/settings", { preHandler: operatorOnly }, async (request, reply) => {
    const shopId = resolveShopId(request);
    const body = z
      .object({
        name: z.string().min(2).max(120).optional(),
        area: z.string().max(120).optional(),
        city: z.string().max(80).optional(),
        open: z.boolean().optional(),
        acceptingJobs: z.boolean().optional(),
        estimatedMinutes: z.number().int().min(1).max(120).optional(),
        gstRate: z.number().min(0).max(0.5).optional(),
        gstEnabled: z.boolean().optional(),
        pricing: z.record(z.string(), z.number().min(0)).optional(),
      })
      .parse(request.body);

    const res = await query(
      `UPDATE shops
       SET name = COALESCE($1, name),
           area = COALESCE($2, area),
           city = COALESCE($3, city),
           open = COALESCE($4, open),
           accepting_jobs = COALESCE($5, accepting_jobs),
           estimated_minutes = COALESCE($6, estimated_minutes),
           gst_rate = COALESCE($7, gst_rate),
           gst_enabled = COALESCE($8, gst_enabled),
           pricing = COALESCE($9::jsonb, pricing),
           updated_at = now()
       WHERE id = $10
       RETURNING *`,
      [
        body.name ?? null,
        body.area ?? null,
        body.city ?? null,
        body.open ?? null,
        body.acceptingJobs ?? null,
        body.estimatedMinutes ?? null,
        body.gstRate ?? null,
        body.gstEnabled ?? null,
        body.pricing ? JSON.stringify(body.pricing) : null,
        shopId,
      ],
    );
    return reply.send({ ok: true, settings: res.rows[0] });
  });

  // Printers inside Print Settings
  app.get("/api/operator/printers", { preHandler: shopMember }, async (request, reply) => {
    const shopId = resolveShopId(request);
    const res = await query(`SELECT * FROM printers WHERE shop_id = $1 ORDER BY is_default DESC, name ASC`, [shopId]);
    return reply.send({ ok: true, printers: res.rows });
  });

  app.post("/api/operator/printers", { preHandler: operatorOnly }, async (request, reply) => {
    const shopId = resolveShopId(request);
    const body = z
      .object({
        externalKey: z.string().min(1),
        name: z.string().min(1),
        model: z.string().default(""),
        printerType: z.string().default("laser"),
        colorConfig: z.enum(["color", "bw", "both"]).default("both"),
        supportedPaperSizes: z.array(z.string()).default(["A4", "A3"]),
        isDefault: z.boolean().default(false),
        role: z.string().default("General"),
        available: z.boolean().default(true),
        customBwRate: z.number().nullable().optional(),
        customColorRate: z.number().nullable().optional(),
      })
      .parse(request.body);

    if (body.isDefault) {
      await query(`UPDATE printers SET is_default = false WHERE shop_id = $1`, [shopId]);
    }

    const res = await query(
      `INSERT INTO printers (shop_id, owner_user_id, external_key, name, model, printer_type, color_config, supported_paper_sizes, is_default, role, available, supports_color, custom_bw_rate, custom_color_rate)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14)
       ON CONFLICT (shop_id, external_key) DO UPDATE SET
         name = EXCLUDED.name, model = EXCLUDED.model, printer_type = EXCLUDED.printer_type,
         color_config = EXCLUDED.color_config, supported_paper_sizes = EXCLUDED.supported_paper_sizes,
         is_default = EXCLUDED.is_default, role = EXCLUDED.role, available = EXCLUDED.available,
         custom_bw_rate = EXCLUDED.custom_bw_rate, custom_color_rate = EXCLUDED.custom_color_rate, updated_at = now()
       RETURNING *`,
      [
        shopId,
        request.authUser!.sub,
        body.externalKey,
        body.name,
        body.model,
        body.printerType,
        body.colorConfig,
        body.supportedPaperSizes,
        body.isDefault,
        body.role,
        body.available,
        body.colorConfig !== "bw",
        body.customBwRate ?? null,
        body.customColorRate ?? null,
      ],
    );
    return reply.code(201).send({ ok: true, printer: res.rows[0] });
  });

  app.delete("/api/operator/printers/:id", { preHandler: operatorOnly }, async (request, reply) => {
    const { id } = request.params as { id: string };
    const shopId = resolveShopId(request);
    await query(`DELETE FROM printers WHERE id = $1 AND shop_id = $2`, [id, shopId]);
    return reply.send({ ok: true });
  });

  // Shop-Specific Customer QR & PIN Management
  app.get("/api/operator/qr", { preHandler: shopMember }, async (request, reply) => {
    const shopId = resolveShopId(request);
    const res = await query<{
      id: string;
      slug: string;
      name: string;
      area: string;
      city: string;
      qr_token: string;
      qr_enabled: boolean;
      pin_last4: string;
      qr_updated_at: string;
      pin_updated_at: string;
    }>(
      `SELECT id, slug, name, area, city, qr_token, qr_enabled, pin_last4, qr_updated_at, pin_updated_at
       FROM shops WHERE id = $1`,
      [shopId],
    );
    const shop = res.rows[0];
    if (!shop) return reply.code(404).send({ ok: false, error: "Shop not found" });

    const frontendBase = (process.env.CORS_ORIGIN || "https://os-main-blush.vercel.app").split(",")[0]!.trim();
    const qrUrl = `${frontendBase}/print?qr=${encodeURIComponent(shop.qr_token)}`;
    const manualUrl = `${frontendBase}/print?shop=${encodeURIComponent(shop.slug)}`;
    const qrDataUrl = await QRCode.toDataURL(qrUrl, { width: 512, margin: 2 });

    return reply.send({
      ok: true,
      qr: {
        shopName: shop.name,
        area: shop.area,
        city: shop.city,
        slug: shop.slug,
        qrEnabled: shop.qr_enabled,
        pin: shop.pin_last4,
        qrUrl,
        manualUrl,
        qrDataUrl,
        qrUpdatedAt: shop.qr_updated_at,
        pinUpdatedAt: shop.pin_updated_at,
      },
    });
  });

  app.post("/api/operator/qr/regenerate", { preHandler: operatorOnly }, async (request, reply) => {
    const shopId = resolveShopId(request);
    const nextToken = randomToken(24);
    await query(
      `UPDATE shops SET qr_token = $1, qr_updated_at = now(), updated_at = now() WHERE id = $2`,
      [nextToken, shopId],
    );
    await recordAuditLog({
      actorUserId: request.authUser!.sub,
      shopId,
      action: "shop.qr_regenerated",
      entityType: "shop",
      entityId: shopId!,
    });
    return reply.send({ ok: true });
  });

  app.post("/api/operator/pin/regenerate", { preHandler: operatorOnly }, async (request, reply) => {
    const shopId = resolveShopId(request);
    const nextPin = String(Math.floor(1000 + Math.random() * 9000));
    const pinHash = await hashSecret(nextPin);
    await query(
      `UPDATE shops SET pin_hash = $1, pin_last4 = $2, pin_updated_at = now(), updated_at = now() WHERE id = $3`,
      [pinHash, nextPin, shopId],
    );
    await recordAuditLog({
      actorUserId: request.authUser!.sub,
      shopId,
      action: "shop.pin_regenerated",
      entityType: "shop",
      entityId: shopId!,
    });
    return reply.send({ ok: true, pin: nextPin });
  });

  app.patch("/api/operator/qr/toggle", { preHandler: operatorOnly }, async (request, reply) => {
    const shopId = resolveShopId(request);
    const { enabled } = z.object({ enabled: z.boolean() }).parse(request.body);
    await query(`UPDATE shops SET qr_enabled = $1, qr_updated_at = now() WHERE id = $2`, [enabled, shopId]);
    return reply.send({ ok: true, qrEnabled: enabled });
  });

  // Inventory CRUD
  app.get("/api/operator/inventory", { preHandler: shopMember }, async (request, reply) => {
    const shopId = resolveShopId(request);
    const res = await query(`SELECT * FROM inventory_items WHERE shop_id = $1 ORDER BY name ASC`, [shopId]);
    return reply.send({ ok: true, items: res.rows });
  });

  app.post("/api/operator/inventory", { preHandler: shopMember }, async (request, reply) => {
    const shopId = resolveShopId(request);
    const body = z
      .object({
        name: z.string().min(2),
        category: z.enum(["paper", "toner", "pvc_lamination", "binding"]),
        stock: z.number().int().min(0),
        minThreshold: z.number().int().min(0),
        unit: z.string().default("Units"),
        unitCost: z.number().min(0),
        supplier: z.string().default(""),
      })
      .parse(request.body);
    const res = await query(
      `INSERT INTO inventory_items (shop_id, name, category, stock, min_threshold, unit, unit_cost, supplier)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8) RETURNING *`,
      [shopId, body.name, body.category, body.stock, body.minThreshold, body.unit, body.unitCost, body.supplier],
    );
    return reply.code(201).send({ ok: true, item: res.rows[0] });
  });

  app.patch("/api/operator/inventory/:id", { preHandler: shopMember }, async (request, reply) => {
    const { id } = request.params as { id: string };
    const shopId = resolveShopId(request);
    const { delta } = z.object({ delta: z.number().int() }).parse(request.body);
    const res = await query(
      `UPDATE inventory_items SET stock = GREATEST(0, stock + $1), updated_at = now()
       WHERE id = $2 AND shop_id = $3 RETURNING *`,
      [delta, id, shopId],
    );
    return reply.send({ ok: true, item: res.rows[0] });
  });

  // Staff management (Operator / Admin only)
  app.get("/api/operator/staff", { preHandler: operatorOnly }, async (request, reply) => {
    const shopId = resolveShopId(request);
    const res = await query(
      `SELECT id, email, name, role_title, active, permissions, last_active_at, created_at
       FROM users WHERE shop_id = $1 AND role = 'staff' ORDER BY created_at DESC`,
      [shopId],
    );
    return reply.send({ ok: true, staff: res.rows });
  });

  app.post("/api/operator/staff", { preHandler: operatorOnly }, async (request, reply) => {
    const shopId = resolveShopId(request);
    const body = z
      .object({
        name: z.string().min(2),
        email: z.string().email(),
        password: z.string().min(8),
        roleTitle: z.string().default("Counter Operator"),
        permissions: z.array(z.string()).default(["print_queue"]),
      })
      .parse(request.body);

    const passHash = await hashSecret(body.password);
    const res = await query(
      `INSERT INTO users (email, password_hash, name, role, role_title, shop_id, must_change_password, permissions)
       VALUES ($1, $2, $3, 'staff', $4, $5, true, $6)
       RETURNING id, email, name, role_title, active, permissions, created_at`,
      [body.email.toLowerCase(), passHash, body.name, body.roleTitle, shopId, body.permissions],
    );
    return reply.code(201).send({ ok: true, member: res.rows[0] });
  });

  app.patch("/api/operator/staff/:id", { preHandler: operatorOnly }, async (request, reply) => {
    const { id } = request.params as { id: string };
    const shopId = resolveShopId(request);
    const body = z
      .object({
        active: z.boolean().optional(),
        permissions: z.array(z.string()).optional(),
        newPassword: z.string().min(8).optional(),
      })
      .parse(request.body);

    const passHash = body.newPassword ? await hashSecret(body.newPassword) : null;
    const res = await query(
      `UPDATE users
       SET active = COALESCE($1, active),
           permissions = COALESCE($2, permissions),
           password_hash = COALESCE($3, password_hash),
           updated_at = now()
       WHERE id = $4 AND shop_id = $5 AND role = 'staff'
       RETURNING id, email, name, role_title, active, permissions`,
      [body.active ?? null, body.permissions ?? null, passHash, id, shopId],
    );
    return reply.send({ ok: true, member: res.rows[0] });
  });

  // Notifications
  app.post("/api/operator/notifications/:id/read", { preHandler: shopMember }, async (request, reply) => {
    const { id } = request.params as { id: string };
    const shopId = resolveShopId(request);
    await query(`UPDATE notifications SET read = true WHERE id = $1 AND shop_id = $2`, [id, shopId]);
    return reply.send({ ok: true });
  });
}
