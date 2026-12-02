const os = require("node:os");
const fs = require("node:fs");
const path = require("node:path");
const crypto = require("node:crypto");

const VERIFY_INTERVAL_MS = 15 * 60 * 1000; // 15 minutes
const DEFAULT_SERVER_URL = "https://os-main-blush.vercel.app";
const OFFLINE_GRACE_MS = 24 * 60 * 60 * 1000; // 24 hours

class LicenseManager {
  constructor({ baseDir, db, safeStorage, appVersion = "1.2.2", onStateChange }) {
    this.baseDir = baseDir;
    this.db = db;
    this.safeStorage = safeStorage;
    this.appVersion = appVersion;
    this.onStateChange = onStateChange;
    this.vaultPath = path.join(baseDir, "license.vault");
    this.verifyTimer = null;

    this.state = {
      authenticated: false,
      unlocked: false,
      reason: "Sign in with your Print Hub account to activate.",
      user: null,
      membership: null,
      lastVerifiedAt: null,
      offlineMode: false,
      serverUrl: this.db.getSetting("serverUrl", DEFAULT_SERVER_URL),
    };
  }

  getOrCreateDeviceId() {
    let deviceId = this.db.getSetting("deviceId", null);
    if (!deviceId) {
      deviceId = `win-${crypto.randomUUID()}`;
      this.db.setSetting("deviceId", deviceId);
    }
    return deviceId;
  }

  getDeviceName() {
    return os.hostname() || (process.platform === "darwin" ? "Mac" : "Windows PC");
  }

  getOsPlatformLabel() {
    if (process.platform === "darwin") return `macOS ${os.release()}`;
    if (process.platform === "win32") return `Windows ${os.release()}`;
    return `${os.type()} ${os.release()}`;
  }

  getDeviceInfo() {
    return {
      deviceId: this.getOrCreateDeviceId(),
      deviceName: this.db.getSetting("customDeviceName", null) || this.getDeviceName(),
      osPlatform: this.getOsPlatformLabel(),
      appVersion: this.appVersion,
      platform: process.platform,
    };
  }

  async renameDevice(targetDeviceId, newName) {
    const cleanName = String(newName || "").trim().slice(0, 80);
    if (!cleanName) return { ok: false, error: "Device name required." };
    if (targetDeviceId === this.getOrCreateDeviceId()) {
      this.db.setSetting("customDeviceName", cleanName);
    }
    const userId = this.state.user?.id;
    if (!userId) return { ok: true, deviceName: cleanName };
    const baseUrl = (this.state.serverUrl || DEFAULT_SERVER_URL).replace(/\/$/, "");
    try {
      const res = await fetch(`${baseUrl}/api/companion/rename`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ userId, deviceId: targetDeviceId, deviceName: cleanName }),
      });
      const data = await res.json();
      return { ok: Boolean(res.ok && data.ok), error: data.error };
    } catch {
      return { ok: false, error: "Unable to sync rename with Print Hub." };
    }
  }

  async listDevices() {
    const userId = this.state.user?.id;
    if (!userId) return { ok: false, devices: [] };
    const baseUrl = (this.state.serverUrl || DEFAULT_SERVER_URL).replace(/\/$/, "");
    try {
      const res = await fetch(`${baseUrl}/api/companion/devices?userId=${encodeURIComponent(userId)}`);
      if (!res.ok) return { ok: false, devices: [] };
      const data = await res.json();
      return { ok: true, devices: data.devices || [] };
    } catch {
      return { ok: false, devices: [] };
    }
  }

  async revokeDevice(targetDeviceId) {
    const userId = this.state.user?.id;
    if (!userId || !targetDeviceId) return { ok: false };
    const baseUrl = (this.state.serverUrl || DEFAULT_SERVER_URL).replace(/\/$/, "");
    try {
      const res = await fetch(`${baseUrl}/api/companion/revoke`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ userId, deviceId: targetDeviceId }),
      });
      const data = await res.json();
      if (targetDeviceId === this.getOrCreateDeviceId() && res.ok) {
        await this.verifyOrRefresh();
      }
      return { ok: Boolean(res.ok && data.ok) };
    } catch {
      return { ok: false };
    }
  }

  saveVault(secrets) {
    const json = JSON.stringify(secrets);
    if (this.safeStorage && this.safeStorage.isEncryptionAvailable()) {
      const encrypted = this.safeStorage.encryptString(json);
      fs.writeFileSync(this.vaultPath, encrypted);
    } else {
      fs.writeFileSync(this.vaultPath, Buffer.from(json, "utf8"));
    }
  }

  loadVault() {
    if (!fs.existsSync(this.vaultPath)) return null;
    try {
      const buf = fs.readFileSync(this.vaultPath);
      const json =
        this.safeStorage && this.safeStorage.isEncryptionAvailable()
          ? this.safeStorage.decryptString(buf)
          : buf.toString("utf8");
      return JSON.parse(json);
    } catch {
      return null;
    }
  }

  getAccessToken() {
    const vault = this.loadVault();
    return vault?.accessToken || null;
  }

  clearVault() {
    if (fs.existsSync(this.vaultPath)) {
      try {
        fs.unlinkSync(this.vaultPath);
      } catch {
        // Ignore
      }
    }
  }

  async init() {
    const vault = this.loadVault();
    if (!vault || !vault.refreshToken) {
      this.emit();
      return;
    }

    this.state.authenticated = true;
    this.state.user = vault.user || null;
    this.state.membership = vault.membership || null;
    this.state.lastVerifiedAt = vault.lastVerifiedAt || null;

    await this.verifyOrRefresh();
    this.startPeriodicCheck();
  }

  startPeriodicCheck() {
    if (this.verifyTimer) clearInterval(this.verifyTimer);
    this.verifyTimer = setInterval(() => {
      void this.verifyOrRefresh();
    }, VERIFY_INTERVAL_MS);
  }

  stopPeriodicCheck() {
    if (this.verifyTimer) {
      clearInterval(this.verifyTimer);
      this.verifyTimer = null;
    }
  }

  async login(email, password, serverUrl) {
    const baseUrl = (serverUrl || this.state.serverUrl || DEFAULT_SERVER_URL).replace(/\/$/, "");
    this.state.serverUrl = baseUrl;
    this.db.setSetting("serverUrl", baseUrl);

    const res = await fetch(`${baseUrl}/api/companion/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        email,
        password,
        deviceId: this.getOrCreateDeviceId(),
        deviceName: this.db.getSetting("customDeviceName", null) || this.getDeviceName(),
        osPlatform: this.getOsPlatformLabel(),
        appVersion: this.appVersion,
      }),
    });

    const data = await res.json();
    if (!res.ok || !data.ok) {
      return { ok: false, error: data.error || "Authentication failed." };
    }

    const nowIso = new Date().toISOString();
    this.saveVault({
      accessToken: data.accessToken,
      refreshToken: data.refreshToken,
      user: data.user,
      membership: data.membership,
      lastVerifiedAt: nowIso,
    });

    this.state = {
      ...this.state,
      authenticated: true,
      unlocked: Boolean(data.entitlement?.unlocked),
      reason: data.entitlement?.reason || "Verified",
      user: data.user,
      membership: data.membership,
      lastVerifiedAt: nowIso,
      offlineMode: false,
    };

    this.startPeriodicCheck();
    this.emit();
    return { ok: true, state: this.state };
  }

  async verifyOrRefresh() {
    const vault = this.loadVault();
    if (!vault || !vault.accessToken) {
      this.lock("Sign in with your Print Hub account to activate.", false);
      return;
    }

    const baseUrl = (this.state.serverUrl || DEFAULT_SERVER_URL).replace(/\/$/, "");
    try {
      let res = await fetch(`${baseUrl}/api/companion/verify`, {
        method: "POST",
        headers: { Authorization: `Bearer ${vault.accessToken}` },
      });

      if (res.status === 401 && vault.refreshToken) {
        // Attempt token refresh
        const refRes = await fetch(`${baseUrl}/api/companion/refresh`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ refreshToken: vault.refreshToken }),
        });
        const refData = await refRes.json();
        if (!refRes.ok || !refData.ok) {
          this.lock(refData.error || "Session expired or device revoked.", refRes.status === 403);
          return;
        }
        vault.accessToken = refData.accessToken;
        vault.membership = refData.membership;
        vault.lastVerifiedAt = new Date().toISOString();
        this.saveVault(vault);
        this.applyServerDecision(refData.membership, refData.entitlement);
        return;
      }

      const data = await res.json();
      if (!res.ok || !data.ok) {
        this.lock(data.error || "Device authorization revoked.", res.status === 403);
        return;
      }

      vault.membership = data.membership;
      vault.lastVerifiedAt = new Date().toISOString();
      this.saveVault(vault);
      this.applyServerDecision(data.membership, data.entitlement);
    } catch {
      // Server unreachable: apply offline grace period policy
      const lastMs = vault.lastVerifiedAt ? new Date(vault.lastVerifiedAt).getTime() : 0;
      const withinGrace = lastMs > 0 && Date.now() - lastMs < OFFLINE_GRACE_MS;
      const wasActive =
        vault.membership &&
        (vault.membership.status === "active" ||
          vault.membership.status === "trial" ||
          vault.membership.status === "cancelled_active");

      if (withinGrace && wasActive) {
        this.state = {
          ...this.state,
          authenticated: true,
          unlocked: true,
          offlineMode: true,
          reason: "Offline grace period active (re-verifies automatically when online).",
        };
        this.emit();
      } else {
        this.lock("Offline grace period expired. Connect to Print Hub to verify membership.", true);
      }
    }
  }

  applyServerDecision(membership, entitlement) {
    this.state = {
      ...this.state,
      authenticated: true,
      unlocked: Boolean(entitlement?.unlocked),
      reason: entitlement?.reason || "Verified",
      membership,
      lastVerifiedAt: new Date().toISOString(),
      offlineMode: false,
    };
    this.emit();
  }

  lock(reason, keepAuthenticated = true) {
    this.state = {
      ...this.state,
      authenticated: keepAuthenticated,
      unlocked: false,
      reason,
      offlineMode: false,
    };
    this.emit();
  }

  signOut() {
    this.stopPeriodicCheck();
    this.clearVault();
    this.state = {
      ...this.state,
      authenticated: false,
      unlocked: false,
      reason: "Signed out. Sign in with your Print Hub account.",
      user: null,
      membership: null,
      lastVerifiedAt: null,
      offlineMode: false,
    };
    this.emit();
  }

  emit() {
    this.onStateChange?.(this.state);
  }
}

module.exports = { LicenseManager, VERIFY_INTERVAL_MS, OFFLINE_GRACE_MS };
