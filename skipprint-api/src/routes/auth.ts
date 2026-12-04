import type { FastifyInstance } from "fastify";
import { z } from "zod";
import { query } from "../db/pool.js";
import { requireAuth, recordAuditLog } from "../lib/auth-middleware.js";
import {
  hashSecret,
  randomToken,
  sha256,
  signWebAccessToken,
  signWebRefreshToken,
  verifySecret,
  verifyWebRefreshToken,
} from "../lib/security.js";

const registerSchema = z.object({
  email: z.string().email(),
  password: z.string().min(8).max(128),
  name: z.string().min(2).max(80),
  role: z.enum(["customer", "operator"]).default("customer"),
  shopName: z.string().min(2).max(120).optional(),
  city: z.string().max(80).optional(),
  area: z.string().max(120).optional(),
});

const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(1),
});

export async function authRoutes(app: FastifyInstance) {
  // Bootstrap first Master Admin ONLY when zero admins exist in the database
  app.post("/api/auth/bootstrap-admin", async (request, reply) => {
    const existing = await query<{ count: string }>(
      `SELECT COUNT(*)::text AS count FROM users WHERE role = 'admin'`,
    );
    if (Number(existing.rows[0]?.count ?? 0) > 0) {
      return reply.code(403).send({ ok: false, error: "Master Admin already provisioned" });
    }
    const setupSecret = process.env.BOOTSTRAP_ADMIN_SECRET;
    const providedSecret = request.headers["x-bootstrap-secret"];
    if (!setupSecret || providedSecret !== setupSecret) {
      return reply.code(403).send({ ok: false, error: "Invalid bootstrap secret" });
    }

    const body = z
      .object({
        email: z.string().email(),
        password: z.string().min(10),
        name: z.string().min(2),
      })
      .parse(request.body);

    const hash = await hashSecret(body.password);
    const res = await query<{ id: string; email: string; name: string; role: string }>(
      `INSERT INTO users (email, password_hash, name, role, role_title, permissions)
       VALUES ($1, $2, $3, 'admin', 'Master Admin', ARRAY['pdf_tools','photo_studio','pvc_id','design_studio','image_tools','quick_services','print_queue'])
       RETURNING id, email, name, role`,
      [body.email.toLowerCase().trim(), hash, body.name.trim()],
    );

    await query(
      `INSERT INTO companion_memberships (user_id, plan_tier, status, max_devices, period_ends_at)
       VALUES ($1, 'enterprise', 'active', 15, now() + interval '10 years')
       ON CONFLICT (user_id) DO NOTHING`,
      [res.rows[0]!.id],
    );

    return reply.code(201).send({ ok: true, user: res.rows[0] });
  });

  app.post("/api/auth/register", async (request, reply) => {
    const parsed = registerSchema.safeParse(request.body);
    if (!parsed.success) {
      return reply.code(400).send({ ok: false, error: "Invalid registration fields" });
    }
    const { email, password, name, role, shopName, city, area } = parsed.data;
    const cleanEmail = email.toLowerCase().trim();

    const dup = await query(`SELECT id FROM users WHERE email = $1`, [cleanEmail]);
    if (dup.rowCount && dup.rowCount > 0) {
      return reply.code(409).send({ ok: false, error: "An account with this email already exists" });
    }

    let shopId: string | null = null;
    if (role === "operator") {
      const sName = (shopName || `${name}'s Print Shop`).trim();
      const slug = `${sName.toLowerCase().replace(/[^a-z0-9]+/g, "-")}-${randomToken(3).toLowerCase()}`;
      const pin = String(Math.floor(1000 + Math.random() * 9000));
      const pinHash = await hashSecret(pin);
      const qrToken = randomToken(24);
      const shopRes = await query<{ id: string }>(
        `INSERT INTO shops (slug, name, area, city, pin_hash, pin_last4, qr_token, owner_name, owner_email, plan_tier, state)
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, 'starter', 'trial')
         RETURNING id`,
        [slug, sName, area ?? "", city ?? "", pinHash, pin, qrToken, name.trim(), cleanEmail],
      );
      shopId = shopRes.rows[0]!.id;
    }

    const passwordHash = await hashSecret(password);
    const userRes = await query<{
      id: string;
      email: string;
      name: string;
      role: "admin" | "operator" | "staff" | "customer";
      shop_id: string | null;
      permissions: string[];
    }>(
      `INSERT INTO users (email, password_hash, name, role, role_title, shop_id, permissions)
       VALUES ($1, $2, $3, $4, $5, $6, $7)
       RETURNING id, email, name, role, shop_id, permissions`,
      [
        cleanEmail,
        passwordHash,
        name.trim(),
        role,
        role === "operator" ? "Shop Owner" : "Customer",
        shopId,
        role === "operator"
          ? ["pdf_tools", "photo_studio", "pvc_id", "design_studio", "image_tools", "quick_services", "print_queue"]
          : [],
      ],
    );
    const user = userRes.rows[0]!;
    if (role === "operator") {
      await query(
        `INSERT INTO companion_memberships (user_id, plan_tier, status, max_devices, period_ends_at)
         VALUES ($1, 'starter', 'trial', 2, now() + interval '14 days')`,
        [user.id],
      );
    }

    const accessToken = signWebAccessToken({
      sub: user.id,
      email: user.email,
      role: user.role,
      shopId: user.shop_id,
    });
    const jti = randomToken(16);
    const refreshToken = signWebRefreshToken(user.id, jti);
    await query(
      `INSERT INTO refresh_tokens (user_id, token_hash, expires_at)
       VALUES ($1, $2, now() + interval '30 days')`,
      [user.id, sha256(refreshToken)],
    );

    await recordAuditLog({
      actorUserId: user.id,
      shopId: user.shop_id,
      action: "auth.register",
      entityType: "user",
      entityId: user.id,
      metadata: { role },
    });

    return reply.code(201).send({
      ok: true,
      accessToken,
      refreshToken,
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
        role: user.role,
        shopId: user.shop_id,
        permissions: user.permissions,
      },
    });
  });

  app.post("/api/auth/login", async (request, reply) => {
    const parsed = loginSchema.safeParse(request.body);
    if (!parsed.success) {
      return reply.code(400).send({ ok: false, error: "Email and password are required" });
    }
    const cleanEmail = parsed.data.email.toLowerCase().trim();
    const res = await query<{
      id: string;
      email: string;
      password_hash: string;
      name: string;
      role: "admin" | "operator" | "staff" | "customer";
      shop_id: string | null;
      active: boolean;
      must_change_password: boolean;
      permissions: string[];
    }>(
      `SELECT id, email, password_hash, name, role, shop_id, active, must_change_password, permissions
       FROM users WHERE email = $1 LIMIT 1`,
      [cleanEmail],
    );
    const user = res.rows[0];
    if (!user || !(await verifySecret(user.password_hash, parsed.data.password))) {
      return reply.code(401).send({ ok: false, error: "Invalid email or password" });
    }
    if (!user.active) {
      return reply.code(403).send({ ok: false, error: "Account is deactivated by administrator" });
    }

    await query(`UPDATE users SET last_active_at = now() WHERE id = $1`, [user.id]);

    const accessToken = signWebAccessToken({
      sub: user.id,
      email: user.email,
      role: user.role,
      shopId: user.shop_id,
    });
    const jti = randomToken(16);
    const refreshToken = signWebRefreshToken(user.id, jti);
    await query(
      `INSERT INTO refresh_tokens (user_id, token_hash, expires_at)
       VALUES ($1, $2, now() + interval '30 days')`,
      [user.id, sha256(refreshToken)],
    );

    return reply.send({
      ok: true,
      accessToken,
      refreshToken,
      mustChangePassword: user.must_change_password,
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
        role: user.role,
        shopId: user.shop_id,
        permissions: user.permissions ?? [],
      },
    });
  });

  app.post("/api/auth/refresh", async (request, reply) => {
    const token = (request.body as { refreshToken?: string } | undefined)?.refreshToken;
    if (!token) return reply.code(400).send({ ok: false, error: "refreshToken required" });

    const decoded = verifyWebRefreshToken(token);
    if (!decoded) return reply.code(401).send({ ok: false, error: "Invalid refresh token" });

    const tokenHash = sha256(token);
    const row = await query<{ id: string; user_id: string }>(
      `SELECT id, user_id FROM refresh_tokens
       WHERE token_hash = $1 AND revoked_at IS NULL AND expires_at > now() LIMIT 1`,
      [tokenHash],
    );
    if (!row.rows[0]) {
      return reply.code(401).send({ ok: false, error: "Refresh token expired or revoked" });
    }

    const uRes = await query<{
      id: string;
      email: string;
      name: string;
      role: "admin" | "operator" | "staff" | "customer";
      shop_id: string | null;
      active: boolean;
      permissions: string[];
    }>(`SELECT id, email, name, role, shop_id, active, permissions FROM users WHERE id = $1`, [
      row.rows[0].user_id,
    ]);
    const user = uRes.rows[0];
    if (!user || !user.active) {
      return reply.code(403).send({ ok: false, error: "Account inactive" });
    }

    const accessToken = signWebAccessToken({
      sub: user.id,
      email: user.email,
      role: user.role,
      shopId: user.shop_id,
    });
    return reply.send({ ok: true, accessToken, user });
  });

  app.post("/api/auth/logout", async (request, reply) => {
    const token = (request.body as { refreshToken?: string } | undefined)?.refreshToken;
    if (token) {
      await query(`UPDATE refresh_tokens SET revoked_at = now() WHERE token_hash = $1`, [
        sha256(token),
      ]);
    }
    return reply.send({ ok: true });
  });

  app.get("/api/auth/me", { preHandler: requireAuth }, async (request, reply) => {
    return reply.send({ ok: true, user: request.authUser });
  });

  app.post("/api/auth/change-password", { preHandler: requireAuth }, async (request, reply) => {
    const body = z
      .object({
        currentPassword: z.string().optional(),
        newPassword: z.string().min(8).max(128),
      })
      .parse(request.body);

    const u = request.authUser!;
    const row = await query<{ password_hash: string; must_change_password: boolean }>(
      `SELECT password_hash, must_change_password FROM users WHERE id = $1`,
      [u.sub],
    );
    const current = row.rows[0];
    if (!current) return reply.code(404).send({ ok: false, error: "User not found" });

    if (!current.must_change_password) {
      if (!body.currentPassword || !(await verifySecret(current.password_hash, body.currentPassword))) {
        return reply.code(400).send({ ok: false, error: "Current password is incorrect" });
      }
    }

    const nextHash = await hashSecret(body.newPassword);
    await query(
      `UPDATE users SET password_hash = $1, must_change_password = false, updated_at = now() WHERE id = $2`,
      [nextHash, u.sub],
    );
    await recordAuditLog({
      actorUserId: u.sub,
      shopId: u.shopId,
      action: "auth.change_password",
      entityType: "user",
      entityId: u.sub,
    });
    return reply.send({ ok: true });
  });
}
