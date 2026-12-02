const fs = require("node:fs");
const path = require("node:path");
const crypto = require("node:crypto");

function compareVersions(a, b) {
  const pa = String(a || "0.0.0").replace(/^v/, "").split(".").map((n) => parseInt(n, 10) || 0);
  const pb = String(b || "0.0.0").replace(/^v/, "").split(".").map((n) => parseInt(n, 10) || 0);
  const len = Math.max(pa.length, pb.length, 3);
  for (let i = 0; i < len; i++) {
    const va = pa[i] || 0;
    const vb = pb[i] || 0;
    if (va > vb) return 1;
    if (va < vb) return -1;
  }
  return 0;
}

function isTrustedUpdateUrl(urlStr) {
  try {
    const u = new URL(urlStr);
    if (u.protocol === "https:") return true;
    if (u.protocol === "http:" && (u.hostname === "localhost" || u.hostname === "127.0.0.1")) {
      return true;
    }
    return false;
  } catch {
    return false;
  }
}

class AppUpdater {
  constructor({ currentVersion, tempDir, stateDir, onProgress }) {
    this.currentVersion = currentVersion || "1.2.1";
    this.tempDir = tempDir;
    this.stateDir = stateDir || tempDir;
    this.recoveryFile = path.join(this.stateDir, "pending-update.json");
    this.onProgress = onProgress;
    this.lastRelease = null;
    this.downloadedInstallerPath = null;
  }

  checkRecoveryState() {
    if (!fs.existsSync(this.recoveryFile)) return null;
    try {
      const data = JSON.parse(fs.readFileSync(this.recoveryFile, "utf8"));
      if (data.targetVersion && compareVersions(this.currentVersion, data.targetVersion) >= 0) {
        fs.unlinkSync(this.recoveryFile);
        return { recovered: false, updatedTo: this.currentVersion };
      }
      return {
        recovered: true,
        previousVersion: data.fromVersion,
        failedTargetVersion: data.targetVersion,
        installerPath: data.installerPath,
      };
    } catch {
      return null;
    }
  }

  clearRecoveryMarker() {
    if (fs.existsSync(this.recoveryFile)) {
      try {
        fs.unlinkSync(this.recoveryFile);
      } catch {
        // Ignore
      }
    }
  }

  writeRecoveryMarker(installerPath) {
    try {
      fs.mkdirSync(this.stateDir, { recursive: true });
      fs.writeFileSync(
        this.recoveryFile,
        JSON.stringify({
          fromVersion: this.currentVersion,
          targetVersion: this.lastRelease?.latestVersion || null,
          installerPath,
          startedAt: new Date().toISOString(),
        }),
        "utf8",
      );
    } catch {
      // Ignore marker failure
    }
  }

  async checkForUpdates(serverUrl) {
    const baseUrl = String(serverUrl || "https://os-main-blush.vercel.app").replace(/\/$/, "");
    const releaseUrl = `${baseUrl}/api/companion/release`;
    if (!isTrustedUpdateUrl(releaseUrl)) {
      return { ok: false, error: "Untrusted update server URL (HTTPS required)." };
    }

    try {
      const res = await fetch(releaseUrl, {
        method: "GET",
        headers: { "Cache-Control": "no-store" },
      });
      if (!res.ok) {
        return { ok: false, error: `Update check failed (HTTP ${res.status}).` };
      }
      const data = await res.json();
      if (!data || !data.ok || !data.latestVersion) {
        return { ok: false, error: "Invalid release manifest from Print Hub." };
      }

      const updateAvailable = compareVersions(data.latestVersion, this.currentVersion) > 0;
      const rawDownload = data.downloadUrl || `${baseUrl}${data.downloadPath || ""}`;
      const compatible =
        !data.minSupportedVersion || compareVersions(this.currentVersion, data.minSupportedVersion) >= 0;

      this.lastRelease = {
        currentVersion: this.currentVersion,
        latestVersion: data.latestVersion,
        minSupportedVersion: data.minSupportedVersion || this.currentVersion,
        compatible,
        updateAvailable,
        downloadUrl: rawDownload,
        sha256: data.sha256 || null,
        releaseNotes: data.releaseNotes || "",
        publishedAt: data.publishedAt || null,
      };

      return { ok: true, ...this.lastRelease };
    } catch (err) {
      return { ok: false, error: err?.message || "Unable to reach update server." };
    }
  }

  async downloadUpdate() {
    if (!this.lastRelease || !this.lastRelease.updateAvailable) {
      return { ok: false, error: "No update available to download." };
    }
    const url = this.lastRelease.downloadUrl;
    if (!isTrustedUpdateUrl(url)) {
      return { ok: false, error: "Blocked untrusted download URL (HTTPS required)." };
    }

    const updateDir = path.join(this.tempDir, "PrintHubCompanionUpdate");
    fs.mkdirSync(updateDir, { recursive: true });
    const fileName = `PrintHub-Companion-Setup-${this.lastRelease.latestVersion}.exe`;
    const partPath = path.join(updateDir, `${fileName}.part`);
    const finalPath = path.join(updateDir, fileName);

    try {
      const res = await fetch(url);
      if (!res.ok || !res.body) {
        return { ok: false, error: `Download failed (HTTP ${res.status}).` };
      }

      const totalBytes = Number(res.headers.get("content-length") || 0);
      let receivedBytes = 0;
      const hash = crypto.createHash("sha256");
      const out = fs.createWriteStream(partPath);

      const reader = res.body.getReader();
      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        const buf = Buffer.from(value);
        receivedBytes += buf.length;
        hash.update(buf);
        out.write(buf);
        const percent = totalBytes > 0 ? Math.min(100, Math.round((receivedBytes / totalBytes) * 100)) : 0;
        this.onProgress?.({ receivedBytes, totalBytes, percent });
      }

      await new Promise((resolve, reject) => {
        out.on("finish", resolve);
        out.on("error", reject);
        out.end();
      });

      const digest = hash.digest("hex");
      if (this.lastRelease.sha256 && digest.toLowerCase() !== this.lastRelease.sha256.toLowerCase()) {
        fs.unlinkSync(partPath);
        return { ok: false, error: "Update integrity verification (SHA-256) failed." };
      }

      // Verify Windows PE header ('MZ')
      const fd = fs.openSync(partPath, "r");
      const header = Buffer.alloc(2);
      fs.readSync(fd, header, 0, 2, 0);
      fs.closeSync(fd);
      if (header[0] !== 0x4d || header[1] !== 0x5a) {
        fs.unlinkSync(partPath);
        return { ok: false, error: "Downloaded file is not a valid Windows executable." };
      }

      if (fs.existsSync(finalPath)) fs.unlinkSync(finalPath);
      fs.renameSync(partPath, finalPath);
      this.downloadedInstallerPath = finalPath;

      return { ok: true, installerPath: finalPath, sha256: digest };
    } catch (err) {
      if (fs.existsSync(partPath)) {
        try {
          fs.unlinkSync(partPath);
        } catch {
          // Ignore
        }
      }
      return { ok: false, error: err?.message || "Update download interrupted." };
    }
  }
}

module.exports = { AppUpdater, compareVersions, isTrustedUpdateUrl };
