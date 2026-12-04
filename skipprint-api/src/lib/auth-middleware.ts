import type { FastifyReply, FastifyRequest } from "fastify";
import { query } from "../db/pool.js";
import { verifyWebAccessToken, type WebAccessClaims } from "./security.js";

export interface AuthenticatedUser extends WebAccessClaims {
  name: string;
  active: boolean;
  permissions: string[];
}

declare module "fastify" {
  interface FastifyRequest {
    authUser?: AuthenticatedUser;
  }
}

export async function requireAuth(request: FastifyRequest, reply: FastifyReply) {
  const header = request.headers.authorization;
  if (!header?.startsWith("Bearer ")) {
    return reply.code(401).send({ ok: false, error: "Authentication required" });
  }
  const token = header.slice(7).trim();
  const claims = verifyWebAccessToken(token);
  if (!claims) {
    return reply.code(401).send({ ok: false, error: "Invalid or expired token" });
  }

  const res = await query<{
    id: string;
    email: string;
    name: string;
    role: "admin" | "operator" | "staff" | "customer";
    shop_id: string | null;
    active: boolean;
    permissions: string[];
  }>(
    `SELECT id, email, name, role, shop_id, active, permissions
     FROM users WHERE id = $1 LIMIT 1`,
    [claims.sub],
  );

  const user = res.rows[0];
  if (!user || !user.active) {
    return reply.code(403).send({ ok: false, error: "Account is inactive or not found" });
  }

  request.authUser = {
    sub: user.id,
    email: user.email,
    name: user.name,
    role: user.role,
    shopId: user.shop_id,
    active: user.active,
    permissions: user.permissions ?? [],
  };
}

export function requireRoles(...allowed: Array<"admin" | "operator" | "staff" | "customer">) {
  return async (request: FastifyRequest, reply: FastifyReply) => {
    await requireAuth(request, reply);
    if (reply.sent) return;
    const u = request.authUser;
    if (!u || !allowed.includes(u.role)) {
      return reply.code(403).send({ ok: false, error: "Insufficient role permissions" });
    }
  };
}

export function requirePermission(permKey: string) {
  return async (request: FastifyRequest, reply: FastifyReply) => {
    const u = request.authUser;
    if (!u) return reply.code(401).send({ ok: false, error: "Authentication required" });
    if (u.role === "admin" || u.role === "operator") return;
    if (!u.permissions.includes(permKey)) {
      return reply.code(403).send({ ok: false, error: `Missing permission: ${permKey}` });
    }
  };
}

export async function recordAuditLog(params: {
  actorUserId?: string | null;
  shopId?: string | null;
  action: string;
  entityType: string;
  entityId: string;
  metadata?: Record<string, unknown>;
}) {
  await query(
    `INSERT INTO audit_logs (actor_user_id, shop_id, action, entity_type, entity_id, metadata)
     VALUES ($1, $2, $3, $4, $5, $6::jsonb)`,
    [
      params.actorUserId ?? null,
      params.shopId ?? null,
      params.action,
      params.entityType,
      params.entityId,
      JSON.stringify(params.metadata ?? {}),
    ],
  );
}
