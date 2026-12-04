import type { FastifyInstance } from "fastify";
import { query } from "../db/pool.js";
import {
  ACCESS_TOKEN_TTL_SEC,
  OFFLINE_GRACE_PERIOD_SEC,
  REFRESH_TOKEN_TTL_SEC,
  signCompanionToken,
  verifyCompanionToken,
  verifySecret,
} from "../lib/security.js";

function computeEntitlement(m: { status: string; period_ends_at: string | null; plan_tier: string }) {
  const now = Date.now();
  const notExpired = !m.period_ends_at || new Date(m.period_ends_at).getTime() > now;
  const unlocked =
    (m.status === "active" || m.status === "trial" || m.status === "cancelled_active") &&
    m.plan_tier !== "none" &&
    notExpired;
  return {
    unlocked,
    reason: unlocked
      ? "Active SkipPrint membership verified."
      : "No active SkipPrint membership. Upgrade to unlock.",
  };
}

export async function companionRoutes(app: FastifyInstance) {
  // 1. POST /api/companion/login (backward-compatible with Desktop Companion v1.2.2)
  app.post("/api/companion/login", async (request, reply) => {
    const body = (request.body ?? {}) as {
      email?: string;
      password?: string;
      deviceId?: string;
      deviceName?: string;
      osPlatform?: string;
      appVersion?: string;
    };

    const email = (body.email ?? "").trim().toLowerCase();
    const password = body.password ?? "";
    const deviceId = (body.deviceId ?? "").trim();
    const deviceName = (body.deviceName ?? "Windows PC").trim();
    const osPlatform = (body.osPlatform ?? "win32").trim();
    const appVersion = (body.appVersion ?? "1.2.2").trim();

    if (!email || !password || !deviceId) {
      return reply.code(400).send({ ok: false, error: "email, password and deviceId are required." });
    }

    const uRes = await query<{
      id: string;
      email: string;
      password_hash: string;
      name: string;
      role: string;
      shop_id: string | null;
      active: boolean;
    }>(`SELECT id, email, password_hash, name, role, shop_id, active FROM users WHERE email = $1 LIMIT 1`, [
      email,
    ]);
    const user = uRes.rows[0];
    if (!user || !(await verifySecret(user.password_hash, password)) || !user.active) {
      return reply.code(401).send({ ok: false, error: "Invalid SkipPrint email or password." });
    }

    let mRes = await query<{
      plan_tier: string;
      status: string;
      period_ends_at: string | null;
      max_devices: number;
      updated_at: string;
    }>(`SELECT plan_tier, status, period_ends_at, max_devices, updated_at FROM companion_memberships WHERE user_id = $1`, [
      user.id,
    ]);
    let membership = mRes.rows[0];
    if (!membership) {
      membership = {
        plan_tier: "none",
        status: "no_membership",
        period_ends_at: null,
        max_devices: 0,
        updated_at: new Date().toISOString(),
      };
    }

    const entitlement = computeEntitlement(membership);
    if (!entitlement.unlocked) {
      return reply.code(403).send({
        ok: false,
        error: entitlement.reason,
        membership: {
          userId: user.id,
          email: user.email,
          name: user.name,
          role: user.role,
          planTier: membership.plan_tier,
          status: membership.status,
          periodEndsAt: membership.period_ends_at,
          maxDevices: membership.max_devices,
        },
        entitlement,
      });
    }

    const activeDevices = await query<{ id: string; device_id: string }>(
      `SELECT id, device_id FROM companion_devices WHERE user_id = $1 AND status = 'authorized'`,
      [user.id],
    );
    const existing = activeDevices.rows.find((d) => d.device_id === deviceId);
    if (!existing && activeDevices.rows.length >= membership.max_devices) {
      return reply.code(403).send({
        ok: false,
        error: `Device limit reached (${membership.max_devices}). Deactivate an old device in SkipPrint Account Settings.`,
        code: "DEVICE_LIMIT_REACHED",
      });
    }

    const devRes = await query(
      `INSERT INTO companion_devices (user_id, device_id, device_name, os_platform, app_version, status, last_active_at)
       VALUES ($1, $2, $3, $4, $5, 'authorized', now())
       ON CONFLICT (user_id, device_id) DO UPDATE SET
         device_name = EXCLUDED.device_name,
         os_platform = EXCLUDED.os_platform,
         app_version = EXCLUDED.app_version,
         status = 'authorized',
         last_active_at = now()
       RETURNING id, user_id AS "userId", device_id AS "deviceId", device_name AS "deviceName",
                 os_platform AS "osPlatform", app_version AS "appVersion", status,
                 last_active_at AS "lastActiveAt", created_at AS "createdAt"`,
      [user.id, deviceId, deviceName, osPlatform, appVersion],
    );

    const accessToken = signCompanionToken(
      { sub: user.id, email: user.email, deviceId, tokenType: "access" },
      ACCESS_TOKEN_TTL_SEC,
    );
    const refreshToken = signCompanionToken(
      { sub: user.id, email: user.email, deviceId, tokenType: "refresh" },
      REFRESH_TOKEN_TTL_SEC,
    );

    return reply.send({
      ok: true,
      accessToken,
      refreshToken,
      accessTokenExpiresIn: ACCESS_TOKEN_TTL_SEC,
      offlineGracePeriodSec: OFFLINE_GRACE_PERIOD_SEC,
      serverTime: new Date().toISOString(),
      user: { id: user.id, email: user.email, name: user.name, role: user.role, shopId: user.shop_id },
      membership: {
        userId: user.id,
        email: user.email,
        name: user.name,
        role: user.role,
        planTier: membership.plan_tier,
        status: membership.status,
        periodEndsAt: membership.period_ends_at,
        maxDevices: membership.max_devices,
      },
      entitlement,
      device: devRes.rows[0],
    });
  });

  // 2. POST /api/companion/verify
  app.post("/api/companion/verify", async (request, reply) => {
    const auth = request.headers.authorization;
    const token = auth?.startsWith("Bearer ") ? auth.slice(7).trim() : "";
    const payload = verifyCompanionToken(token, "access");
    if (!payload) return reply.code(401).send({ ok: false, error: "Invalid or expired access token." });

    const devRes = await query(
      `SELECT id, user_id AS "userId", device_id AS "deviceId", device_name AS "deviceName", status
       FROM companion_devices WHERE user_id = $1 AND device_id = $2 LIMIT 1`,
      [payload.sub, payload.deviceId],
    );
    const device = devRes.rows[0] as { status: string } | undefined;
    if (!device || device.status !== "authorized") {
      return reply.code(403).send({ ok: false, error: "This device has been deactivated.", code: "DEVICE_REVOKED" });
    }

    await query(`UPDATE companion_devices SET last_active_at = now() WHERE user_id = $1 AND device_id = $2`, [
      payload.sub,
      payload.deviceId,
    ]);

    const mRes = await query<{ plan_tier: string; status: string; period_ends_at: string | null; max_devices: number }>(
      `SELECT plan_tier, status, period_ends_at, max_devices FROM companion_memberships WHERE user_id = $1`,
      [payload.sub],
    );
    const membership = mRes.rows[0] ?? { plan_tier: "none", status: "no_membership", period_ends_at: null, max_devices: 0 };
    const entitlement = computeEntitlement(membership);

    return reply.send({
      ok: entitlement.unlocked,
      serverTime: new Date().toISOString(),
      offlineGracePeriodSec: OFFLINE_GRACE_PERIOD_SEC,
      membership,
      entitlement,
      device,
    });
  });

  // 3. POST /api/companion/refresh
  app.post("/api/companion/refresh", async (request, reply) => {
    const body = (request.body ?? {}) as { refreshToken?: string; deviceId?: string };
    const payload = verifyCompanionToken(body.refreshToken ?? "", "refresh");
    if (!payload || (body.deviceId && payload.deviceId !== body.deviceId)) {
      return reply.code(401).send({ ok: false, error: "Invalid or expired refresh token." });
    }

    const devRes = await query<{ status: string }>(
      `SELECT status FROM companion_devices WHERE user_id = $1 AND device_id = $2 LIMIT 1`,
      [payload.sub, payload.deviceId],
    );
    if (!devRes.rows[0] || devRes.rows[0].status !== "authorized") {
      return reply.code(403).send({ ok: false, error: "Device has been deactivated.", code: "DEVICE_REVOKED" });
    }

    const accessToken = signCompanionToken(
      { sub: payload.sub, email: payload.email, deviceId: payload.deviceId, tokenType: "access" },
      ACCESS_TOKEN_TTL_SEC,
    );
    return reply.send({
      ok: true,
      accessToken,
      accessTokenExpiresIn: ACCESS_TOKEN_TTL_SEC,
      serverTime: new Date().toISOString(),
    });
  });

  // 4. GET /api/companion/devices
  app.get("/api/companion/devices", async (request, reply) => {
    const { userId } = request.query as { userId?: string };
    if (!userId) return reply.code(400).send({ ok: false, error: "userId is required" });

    const [mRes, dRes] = await Promise.all([
      query(`SELECT plan_tier AS "planTier", status, period_ends_at AS "periodEndsAt", max_devices AS "maxDevices" FROM companion_memberships WHERE user_id = $1`, [userId]),
      query(
        `SELECT id, user_id AS "userId", device_id AS "deviceId", device_name AS "deviceName",
                os_platform AS "osPlatform", app_version AS "appVersion", status,
                last_active_at AS "lastActiveAt", created_at AS "createdAt"
         FROM companion_devices WHERE user_id = $1 ORDER BY last_active_at DESC`,
        [userId],
      ),
    ]);
    const membership = (mRes.rows[0] as { planTier: string; status: string; periodEndsAt: string | null; maxDevices: number } | undefined) ?? {
      planTier: "none",
      status: "no_membership",
      periodEndsAt: null,
      maxDevices: 0,
    };
    const entitlement = computeEntitlement({
      status: membership.status,
      period_ends_at: membership.periodEndsAt,
      plan_tier: membership.planTier,
    });
    return reply.send({ ok: true, membership, entitlement, devices: dRes.rows });
  });

  // 5. GET /api/companion/membership
  app.get("/api/companion/membership", async (request, reply) => {
    const { userId } = request.query as { userId?: string };
    if (!userId) return reply.code(400).send({ ok: false, error: "userId is required" });
    const mRes = await query(
      `SELECT plan_tier AS "planTier", status, period_ends_at AS "periodEndsAt", max_devices AS "maxDevices"
       FROM companion_memberships WHERE user_id = $1`,
      [userId],
    );
    const membership = (mRes.rows[0] as { planTier: string; status: string; periodEndsAt: string | null; maxDevices: number } | undefined) ?? {
      planTier: "none",
      status: "no_membership",
      periodEndsAt: null,
      maxDevices: 0,
    };
    return reply.send({
      ok: true,
      membership,
      entitlement: computeEntitlement({
        status: membership.status,
        period_ends_at: membership.periodEndsAt,
        plan_tier: membership.planTier,
      }),
    });
  });

  // 6. POST /api/companion/revoke & /api/companion/rename
  app.post("/api/companion/revoke", async (request, reply) => {
    const { userId, deviceId } = (request.body ?? {}) as { userId?: string; deviceId?: string };
    await query(`UPDATE companion_devices SET status = 'revoked' WHERE user_id = $1 AND device_id = $2`, [
      userId,
      deviceId,
    ]);
    return reply.send({ ok: true });
  });

  app.post("/api/companion/rename", async (request, reply) => {
    const { userId, deviceId, deviceName } = (request.body ?? {}) as {
      userId?: string;
      deviceId?: string;
      deviceName?: string;
    };
    await query(`UPDATE companion_devices SET device_name = $1 WHERE user_id = $2 AND device_id = $3`, [
      deviceName,
      userId,
      deviceId,
    ]);
    return reply.send({ ok: true });
  });

  // 7. GET/POST /api/companion/printers
  app.get("/api/companion/printers", async (request, reply) => {
    const { userId } = request.query as { userId?: string };
    if (!userId) return reply.code(400).send({ ok: false, error: "userId is required" });
    const uRes = await query<{ shop_id: string | null }>(`SELECT shop_id FROM users WHERE id = $1`, [userId]);
    const shopId = uRes.rows[0]?.shop_id;
    if (!shopId) return reply.send({ ok: true, detected: [], saved: [] });
    const pRes = await query(`SELECT * FROM printers WHERE shop_id = $1`, [shopId]);
    return reply.send({ ok: true, detected: [], saved: pRes.rows });
  });

  app.post("/api/companion/printers", async (request, reply) => {
    const body = (request.body ?? {}) as {
      userId?: string;
      action?: string;
      printers?: Array<{
        id?: string;
        name: string;
        model?: string;
        colorConfig?: "color" | "bw" | "both";
        isDefault?: boolean;
        role?: string;
        connected?: boolean;
        status?: string;
        supportsColor?: boolean;
      }>;
    };
    if (!body.userId) return reply.code(400).send({ ok: false, error: "userId required" });
    const uRes = await query<{ shop_id: string | null }>(`SELECT shop_id FROM users WHERE id = $1`, [body.userId]);
    const shopId = uRes.rows[0]?.shop_id;
    if (!shopId) return reply.send({ ok: true, saved: [] });

    for (const p of body.printers ?? []) {
      await query(
        `INSERT INTO printers (shop_id, owner_user_id, external_key, name, model, color_config, is_default, role, connected, status, supports_color)
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11)
         ON CONFLICT (shop_id, external_key) DO UPDATE SET
           name = EXCLUDED.name, model = EXCLUDED.model, color_config = EXCLUDED.color_config,
           is_default = EXCLUDED.is_default, role = EXCLUDED.role, connected = EXCLUDED.connected,
           status = EXCLUDED.status, supports_color = EXCLUDED.supports_color, updated_at = now()`,
        [
          shopId,
          body.userId,
          p.id || p.name,
          p.name,
          p.model || "",
          p.colorConfig || "both",
          Boolean(p.isDefault),
          p.role || "General",
          p.connected !== false,
          p.status || "idle",
          p.supportsColor !== false,
        ],
      );
    }

    const saved = await query(`SELECT * FROM printers WHERE shop_id = $1`, [shopId]);
    return reply.send({ ok: true, saved: saved.rows });
  });

  // 8. GET /api/companion/release
  app.get("/api/companion/release", async (_req, reply) => {
    return reply.send({
      ok: true,
      version: "1.2.2",
      downloadUrl: "https://github.com/nroptical786/printhub-os/releases/latest",
    });
  });
}
