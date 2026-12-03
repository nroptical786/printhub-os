import { DEMO_ACCOUNTS } from "@/demo/seed";

export type MembershipStatus =
  "active" | "trial" | "cancelled_active" | "expired" | "suspended" | "no_membership";

export type CompanionPlanTier = "none" | "starter" | "growth" | "enterprise";

export interface CompanionMembershipRecord {
  userId: string;
  email: string;
  name: string;
  role: string;
  shopId?: string;
  shopName?: string;
  planTier: CompanionPlanTier;
  status: MembershipStatus;
  periodEndsAt: string | null;
  maxDevices: number;
  updatedAt: string;
}

export interface CompanionDeviceRecord {
  id: string;
  userId: string;
  deviceId: string;
  deviceName: string;
  osPlatform: string;
  appVersion: string;
  status: "authorized" | "revoked";
  lastActiveAt: string;
  createdAt: string;
}

export interface TokenPayload {
  sub: string; // userId
  email: string;
  deviceId: string;
  tokenType: "access" | "refresh";
  iat: number;
  exp: number;
  jti: string;
}

export const PLAN_DEVICE_LIMITS: Record<CompanionPlanTier, number> = {
  none: 0,
  starter: 2,
  growth: 5,
  enterprise: 15,
};

export const ACCESS_TOKEN_TTL_SEC = 15 * 60; // 15 minutes
export const REFRESH_TOKEN_TTL_SEC = 30 * 24 * 60 * 60; // 30 days
export const OFFLINE_GRACE_PERIOD_SEC = 24 * 60 * 60; // 24 hours

export type PrinterColorConfig = "color" | "bw" | "both";

export interface DetectedPrinterRecord {
  id: string;
  name: string;
  model: string;
  portName?: string;
  isDefault: boolean;
  connected: boolean;
  status: "idle" | "printing" | "offline" | "error";
  statusLabel: string;
  supportsColor: boolean;
  capabilities?: { color: boolean | null; duplex: boolean | null };
  detectedAt: string;
}

export interface SavedPrinterRecord {
  id: string;
  name: string;
  model: string;
  colorConfig: PrinterColorConfig;
  isDefault: boolean;
  role: string;
  connected: boolean;
  status: "idle" | "printing" | "offline" | "error";
  supportsColor: boolean;
  updatedAt: string;
}

export interface UserPrintersState {
  detected: DetectedPrinterRecord[];
  saved: SavedPrinterRecord[];
  updatedAt: string;
}

interface LicenseStoreState {
  signingSecret: string;
  memberships: Record<string, CompanionMembershipRecord>;
  devices: CompanionDeviceRecord[];
  printersByUser: Record<string, UserPrintersState>;
}

const DEFAULT_MEMBERSHIPS: Record<string, CompanionMembershipRecord> = {
  "demo-admin-01": {
    userId: "demo-admin-01",
    email: DEMO_ACCOUNTS.admin.email,
    name: DEMO_ACCOUNTS.admin.name,
    role: "admin",
    planTier: "enterprise",
    status: "active",
    periodEndsAt: new Date(Date.now() + 365 * 86400 * 1000).toISOString(),
    maxDevices: PLAN_DEVICE_LIMITS.enterprise,
    updatedAt: new Date().toISOString(),
  },
  "demo-operator-01": {
    userId: "demo-operator-01",
    email: DEMO_ACCOUNTS.operator.email,
    name: DEMO_ACCOUNTS.operator.name,
    role: "operator",
    shopId: DEMO_ACCOUNTS.operator.shopId,
    shopName: DEMO_ACCOUNTS.operator.shopName,
    planTier: "growth",
    status: "active",
    periodEndsAt: new Date(Date.now() + 30 * 86400 * 1000).toISOString(),
    maxDevices: PLAN_DEVICE_LIMITS.growth,
    updatedAt: new Date().toISOString(),
  },
  "demo-staff-01": {
    userId: "demo-staff-01",
    email: DEMO_ACCOUNTS.staff.email,
    name: DEMO_ACCOUNTS.staff.name,
    role: "staff",
    shopId: DEMO_ACCOUNTS.staff.shopId,
    shopName: DEMO_ACCOUNTS.staff.shopName,
    planTier: "growth",
    status: "active",
    periodEndsAt: new Date(Date.now() + 30 * 86400 * 1000).toISOString(),
    maxDevices: PLAN_DEVICE_LIMITS.growth,
    updatedAt: new Date().toISOString(),
  },
};

let memoryStore: LicenseStoreState | null = null;

async function getFsModule() {
  try {
    if (typeof process !== "undefined" && process.versions?.node) {
      const fs = await import("node:fs");
      const path = await import("node:path");
      return { fs, path };
    }
  } catch {
    // Non-Node runtime (e.g. Cloudflare Workers)
  }
  return null;
}

async function getDbPath(): Promise<string | null> {
  const mods = await getFsModule();
  if (!mods) return null;
  const cwdPath = mods.path.resolve(process.cwd(), ".companion-license-store.json");
  try {
    mods.fs.accessSync(process.cwd(), mods.fs.constants.W_OK);
    return cwdPath;
  } catch {
    const os = await import("node:os");
    return mods.path.join(os.tmpdir(), "printhub-companion-license-store.json");
  }
}

function generateRandomHex(bytesLen = 32): string {
  const bytes = new Uint8Array(bytesLen);
  crypto.getRandomValues(bytes);
  return Array.from(bytes, (b) => b.toString(16).padStart(2, "0")).join("");
}

async function loadStore(): Promise<LicenseStoreState> {
  if (memoryStore) return memoryStore;

  const dbPath = await getDbPath();
  const mods = await getFsModule();

  if (dbPath && mods && mods.fs.existsSync(dbPath)) {
    try {
      const raw = mods.fs.readFileSync(dbPath, "utf8");
      const parsed = JSON.parse(raw) as LicenseStoreState;
      memoryStore = {
        signingSecret:
          process.env.COMPANION_SIGNING_SECRET || parsed.signingSecret || generateRandomHex(32),
        memberships: { ...DEFAULT_MEMBERSHIPS, ...parsed.memberships },
        devices: Array.isArray(parsed.devices) ? parsed.devices : [],
        printersByUser: parsed.printersByUser && typeof parsed.printersByUser === "object" ? parsed.printersByUser : {},
      };
      return memoryStore;
    } catch {
      // Fallback to fresh store
    }
  }

  memoryStore = {
    signingSecret: process.env.COMPANION_SIGNING_SECRET || generateRandomHex(32),
    memberships: { ...DEFAULT_MEMBERSHIPS },
    devices: [],
    printersByUser: {},
  };
  await saveStore(memoryStore);
  return memoryStore;
}

async function saveStore(store: LicenseStoreState): Promise<void> {
  memoryStore = store;
  const dbPath = await getDbPath();
  const mods = await getFsModule();
  if (dbPath && mods) {
    try {
      mods.fs.writeFileSync(dbPath, JSON.stringify(store, null, 2), "utf8");
    } catch {
      // Ignore write errors in read-only edge runtimes
    }
  }
}

function base64UrlEncode(input: Uint8Array | string): string {
  const bytes = typeof input === "string" ? new TextEncoder().encode(input) : input;
  let binary = "";
  for (let i = 0; i < bytes.length; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

function base64UrlDecode(str: string): Uint8Array {
  const pad = str.length % 4 === 0 ? "" : "=".repeat(4 - (str.length % 4));
  const b64 = str.replace(/-/g, "+").replace(/_/g, "/") + pad;
  const binary = atob(b64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  return bytes;
}

async function getHmacKey(secret: string): Promise<CryptoKey> {
  const keyData = new TextEncoder().encode(secret);
  return crypto.subtle.importKey("raw", keyData, { name: "HMAC", hash: "SHA-256" }, false, [
    "sign",
    "verify",
  ]);
}

export async function signToken(
  payload: Omit<TokenPayload, "iat" | "exp" | "jti">,
  ttlSec: number,
): Promise<string> {
  const store = await loadStore();
  const now = Math.floor(Date.now() / 1000);
  const fullPayload: TokenPayload = {
    ...payload,
    iat: now,
    exp: now + ttlSec,
    jti: generateRandomHex(12),
  };
  const header = base64UrlEncode(JSON.stringify({ alg: "HS256", typ: "JWT" }));
  const body = base64UrlEncode(JSON.stringify(fullPayload));
  const signingInput = `${header}.${body}`;
  const key = await getHmacKey(store.signingSecret);
  const sigBuffer = await crypto.subtle.sign("HMAC", key, new TextEncoder().encode(signingInput));
  const signature = base64UrlEncode(new Uint8Array(sigBuffer));
  return `${signingInput}.${signature}`;
}

export async function verifyToken(token: string): Promise<TokenPayload | null> {
  try {
    const parts = token.split(".");
    if (parts.length !== 3) return null;
    const [header, body, sig] = parts;
    const store = await loadStore();
    const key = await getHmacKey(store.signingSecret);
    const sigBytes = base64UrlDecode(sig);
    const valid = await crypto.subtle.verify(
      "HMAC",
      key,
      sigBytes.buffer as ArrayBuffer,
      new TextEncoder().encode(`${header}.${body}`),
    );
    if (!valid) return null;
    const payload = JSON.parse(new TextDecoder().decode(base64UrlDecode(body))) as TokenPayload;
    const now = Math.floor(Date.now() / 1000);
    if (payload.exp <= now) return null;
    return payload;
  } catch {
    return null;
  }
}

export function isMembershipEntitled(m: CompanionMembershipRecord): {
  unlocked: boolean;
  reason: string;
} {
  if (m.status === "suspended") {
    return { unlocked: false, reason: "Account or shop membership is suspended." };
  }
  if (m.status === "no_membership" || m.planTier === "none") {
    return { unlocked: false, reason: "No active SkipPrint membership. Upgrade to unlock." };
  }
  if (m.status === "expired") {
    return { unlocked: false, reason: "Membership expired. Renew your plan to resume." };
  }
  if (m.status === "cancelled_active") {
    if (m.periodEndsAt && new Date(m.periodEndsAt).getTime() > Date.now()) {
      return { unlocked: true, reason: "Cancelled subscription active until period end." };
    }
    return { unlocked: false, reason: "Cancelled subscription period has ended." };
  }
  if (m.status === "active" || m.status === "trial") {
    return { unlocked: true, reason: "Active SkipPrint membership verified." };
  }
  return { unlocked: false, reason: "Membership status could not be verified." };
}

export async function authenticateCompanionUser(params: {
  email: string;
  password: string;
  deviceId: string;
  deviceName: string;
  osPlatform?: string | undefined;
  appVersion?: string | undefined;
}) {
  const emailNorm = params.email.trim().toLowerCase();
  const matched = Object.values(DEMO_ACCOUNTS).find(
    (a) => a.email.toLowerCase() === emailNorm && a.password === params.password,
  );

  if (!matched) {
    return { ok: false as const, status: 401, error: "Invalid SkipPrint email or password." };
  }

  const store = await loadStore();
  let membership = store.memberships[matched.id];
  if (!membership) {
    membership = {
      userId: matched.id,
      email: matched.email,
      name: matched.name,
      role: matched.role,
      shopId: matched.shopId,
      shopName: matched.shopName,
      planTier: "growth",
      status: "active",
      periodEndsAt: new Date(Date.now() + 30 * 86400 * 1000).toISOString(),
      maxDevices: PLAN_DEVICE_LIMITS.growth,
      updatedAt: new Date().toISOString(),
    };
    store.memberships[matched.id] = membership;
  }

  const entitlement = isMembershipEntitled(membership);

  // Check device authorization & limits
  const existingDevice = store.devices.find(
    (d) => d.userId === matched.id && d.deviceId === params.deviceId,
  );

  const authorizedCount = store.devices.filter(
    (d) => d.userId === matched.id && d.status === "authorized",
  ).length;

  const nowIso = new Date().toISOString();

  if (existingDevice) {
    if (existingDevice.status === "revoked") {
      // Allow re-authorization only if under device limit
      if (authorizedCount >= membership.maxDevices && membership.maxDevices > 0) {
        return {
          ok: false as const,
          status: 403,
          error: `Device limit reached (${membership.maxDevices}). Deactivate an old device in SkipPrint Account Settings.`,
        };
      }
      existingDevice.status = "authorized";
    }
    existingDevice.deviceName = params.deviceName || existingDevice.deviceName;
    existingDevice.appVersion = params.appVersion || existingDevice.appVersion;
    existingDevice.lastActiveAt = nowIso;
  } else {
    if (membership.maxDevices > 0 && authorizedCount >= membership.maxDevices) {
      return {
        ok: false as const,
        status: 403,
        error: `Device limit reached (${membership.maxDevices} max on ${membership.planTier} plan). Deactivate an existing device in SkipPrint Settings.`,
      };
    }
    store.devices.push({
      id: `dev-${generateRandomHex(6)}`,
      userId: matched.id,
      deviceId: params.deviceId,
      deviceName: params.deviceName || "Windows PC",
      osPlatform: params.osPlatform || "Windows",
      appVersion: params.appVersion || "1.0.0",
      status: "authorized",
      lastActiveAt: nowIso,
      createdAt: nowIso,
    });
  }

  await saveStore(store);

  const accessToken = await signToken(
    { sub: matched.id, email: matched.email, deviceId: params.deviceId, tokenType: "access" },
    ACCESS_TOKEN_TTL_SEC,
  );
  const refreshToken = await signToken(
    { sub: matched.id, email: matched.email, deviceId: params.deviceId, tokenType: "refresh" },
    REFRESH_TOKEN_TTL_SEC,
  );

  return {
    ok: true as const,
    accessToken,
    refreshToken,
    expiresInSec: ACCESS_TOKEN_TTL_SEC,
    offlineGraceSec: OFFLINE_GRACE_PERIOD_SEC,
    user: {
      id: matched.id,
      email: matched.email,
      name: matched.name,
      role: matched.role,
      shopName: matched.shopName,
    },
    membership,
    entitlement,
  };
}

export async function verifyCompanionLicense(accessToken: string) {
  const payload = await verifyToken(accessToken);
  if (!payload || payload.tokenType !== "access") {
    return { ok: false as const, status: 401, error: "Invalid or expired access token." };
  }

  const store = await loadStore();
  const device = store.devices.find(
    (d) => d.userId === payload.sub && d.deviceId === payload.deviceId,
  );
  if (!device || device.status !== "authorized") {
    return {
      ok: false as const,
      status: 403,
      error: "This device has been revoked or deactivated.",
    };
  }

  device.lastActiveAt = new Date().toISOString();
  await saveStore(store);

  const membership = store.memberships[payload.sub];
  if (!membership) {
    return { ok: false as const, status: 403, error: "Membership record not found." };
  }

  const entitlement = isMembershipEntitled(membership);
  return {
    ok: true as const,
    membership,
    entitlement,
    device,
    verifiedAt: new Date().toISOString(),
    offlineGraceSec: OFFLINE_GRACE_PERIOD_SEC,
  };
}

export async function refreshCompanionToken(refreshToken: string) {
  const payload = await verifyToken(refreshToken);
  if (!payload || payload.tokenType !== "refresh") {
    return {
      ok: false as const,
      status: 401,
      error: "Invalid or expired refresh token. Please sign in again.",
    };
  }

  const store = await loadStore();
  const device = store.devices.find(
    (d) => d.userId === payload.sub && d.deviceId === payload.deviceId,
  );
  if (!device || device.status !== "authorized") {
    return { ok: false as const, status: 403, error: "Device authorization has been revoked." };
  }

  device.lastActiveAt = new Date().toISOString();
  await saveStore(store);

  const membership = store.memberships[payload.sub];
  if (!membership) {
    return { ok: false as const, status: 403, error: "Membership record not found." };
  }

  const entitlement = isMembershipEntitled(membership);
  const accessToken = await signToken(
    { sub: payload.sub, email: payload.email, deviceId: payload.deviceId, tokenType: "access" },
    ACCESS_TOKEN_TTL_SEC,
  );

  return {
    ok: true as const,
    accessToken,
    expiresInSec: ACCESS_TOKEN_TTL_SEC,
    offlineGraceSec: OFFLINE_GRACE_PERIOD_SEC,
    membership,
    entitlement,
  };
}

export async function listUserDevices(userId: string) {
  const store = await loadStore();
  const devices = store.devices.filter((d) => d.userId === userId);
  const membership = store.memberships[userId] || null;
  const entitlement = membership
    ? isMembershipEntitled(membership)
    : { unlocked: false, reason: "No membership" };
  return { devices, membership, entitlement };
}

export async function revokeUserDevice(userId: string, deviceRecordId: string) {
  const store = await loadStore();
  const dev = store.devices.find(
    (d) => d.userId === userId && (d.id === deviceRecordId || d.deviceId === deviceRecordId),
  );
  if (!dev) return { ok: false as const, error: "Device not found." };
  dev.status = "revoked";
  await saveStore(store);
  return { ok: true as const, device: dev };
}

export async function renameUserDevice(userId: string, deviceRecordId: string, newName: string) {
  const cleanName = newName.trim().slice(0, 80);
  if (!cleanName) return { ok: false as const, error: "Device name is required." };
  const store = await loadStore();
  const dev = store.devices.find(
    (d) => d.userId === userId && (d.id === deviceRecordId || d.deviceId === deviceRecordId),
  );
  if (!dev) return { ok: false as const, error: "Device not found." };
  dev.deviceName = cleanName;
  await saveStore(store);
  return { ok: true as const, device: dev };
}

export async function updateMembershipStatus(params: {
  userId: string;
  planTier?: CompanionPlanTier | undefined;
  status: MembershipStatus;
  periodEndsAt?: string | null | undefined;
}) {
  const store = await loadStore();
  const existing = store.memberships[params.userId];
  if (!existing) {
    return { ok: false as const, error: "User membership record not found." };
  }
  const tier = params.planTier ?? existing.planTier;
  existing.planTier = tier;
  existing.status = params.status;
  existing.maxDevices = PLAN_DEVICE_LIMITS[tier];
  if (params.periodEndsAt !== undefined) {
    existing.periodEndsAt = params.periodEndsAt;
  }
  existing.updatedAt = new Date().toISOString();
  await saveStore(store);
  return {
    ok: true as const,
    membership: existing,
    entitlement: isMembershipEntitled(existing),
  };
}

export async function getUserPrinters(userId: string): Promise<UserPrintersState> {
  const store = await loadStore();
  return (
    store.printersByUser[userId] || {
      detected: [],
      saved: [],
      updatedAt: new Date().toISOString(),
    }
  );
}

export async function syncUserDetectedPrinters(
  userId: string,
  detected: DetectedPrinterRecord[],
): Promise<UserPrintersState> {
  const store = await loadStore();
  const prev = store.printersByUser[userId] || { detected: [], saved: [], updatedAt: "" };
  const now = new Date().toISOString();

  // Keep saved printers' connection status updated from real Windows detection
  const byName = new Map(detected.map((p) => [p.name.toLowerCase(), p]));
  const updatedSaved = prev.saved.map((sp) => {
    const match = byName.get(sp.name.toLowerCase());
    if (!match) {
      return { ...sp, connected: false, status: "offline" as const };
    }
    return {
      ...sp,
      connected: match.connected,
      status: match.status,
      supportsColor: match.supportsColor,
    };
  });

  const next: UserPrintersState = {
    detected,
    saved: updatedSaved,
    updatedAt: now,
  };
  store.printersByUser[userId] = next;
  await saveStore(store);
  return next;
}

export async function saveUserPrinters(
  userId: string,
  saved: SavedPrinterRecord[],
): Promise<UserPrintersState> {
  const store = await loadStore();
  const prev = store.printersByUser[userId] || { detected: [], saved: [], updatedAt: "" };
  const next: UserPrintersState = {
    detected: prev.detected,
    saved,
    updatedAt: new Date().toISOString(),
  };
  store.printersByUser[userId] = next;
  await saveStore(store);
  return next;
}
