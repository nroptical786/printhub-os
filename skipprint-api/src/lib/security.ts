import argon2 from "argon2";
import crypto from "node:crypto";
import jwt from "jsonwebtoken";

const ACCESS_SECRET = () => process.env.JWT_ACCESS_SECRET || "dev-access-secret-change-in-prod";
const REFRESH_SECRET = () => process.env.JWT_REFRESH_SECRET || "dev-refresh-secret-change-in-prod";
const COMPANION_SECRET = () => process.env.COMPANION_SIGNING_SECRET || ACCESS_SECRET();

export const ACCESS_TOKEN_TTL_SEC = 15 * 60;
export const REFRESH_TOKEN_TTL_SEC = 30 * 24 * 60 * 60;
export const OFFLINE_GRACE_PERIOD_SEC = 24 * 60 * 60;

export async function hashSecret(plain: string): Promise<string> {
  return argon2.hash(plain, { type: argon2.argon2id });
}

export async function verifySecret(hash: string, plain: string): Promise<boolean> {
  try {
    return await argon2.verify(hash, plain);
  } catch {
    return false;
  }
}

export function sha256(input: string): string {
  return crypto.createHash("sha256").update(input).digest("hex");
}

export function randomToken(bytes = 24): string {
  return crypto.randomBytes(bytes).toString("base64url");
}

export interface WebAccessClaims {
  sub: string;
  email: string;
  role: "admin" | "operator" | "staff" | "customer";
  shopId: string | null;
}

export function signWebAccessToken(claims: WebAccessClaims): string {
  return jwt.sign(claims, ACCESS_SECRET(), { expiresIn: "15m" });
}

export function verifyWebAccessToken(token: string): WebAccessClaims | null {
  try {
    return jwt.verify(token, ACCESS_SECRET()) as WebAccessClaims;
  } catch {
    return null;
  }
}

export function signWebRefreshToken(userId: string, jti: string): string {
  return jwt.sign({ sub: userId, jti }, REFRESH_SECRET(), { expiresIn: "30d" });
}

export function verifyWebRefreshToken(token: string): { sub: string; jti: string } | null {
  try {
    return jwt.verify(token, REFRESH_SECRET()) as { sub: string; jti: string };
  } catch {
    return null;
  }
}

export interface CompanionTokenPayload {
  sub: string;
  email: string;
  deviceId: string;
  tokenType: "access" | "refresh";
  iat: number;
  exp: number;
  jti: string;
}

export function signCompanionToken(
  payload: Omit<CompanionTokenPayload, "iat" | "exp" | "jti">,
  ttlSec: number,
): string {
  const now = Math.floor(Date.now() / 1000);
  const full: CompanionTokenPayload = {
    ...payload,
    iat: now,
    exp: now + ttlSec,
    jti: crypto.randomUUID(),
  };
  return jwt.sign(full, COMPANION_SECRET(), { algorithm: "HS256" });
}

export function verifyCompanionToken(
  token: string,
  expectedType?: "access" | "refresh",
): CompanionTokenPayload | null {
  try {
    const decoded = jwt.verify(token, COMPANION_SECRET(), {
      algorithms: ["HS256"],
    }) as CompanionTokenPayload;
    if (expectedType && decoded.tokenType !== expectedType) return null;
    return decoded;
  } catch {
    return null;
  }
}
