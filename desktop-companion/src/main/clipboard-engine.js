const fs = require("node:fs");
const path = require("node:path");
const crypto = require("node:crypto");
const { spawn } = require("node:child_process");

const MAX_TEXT_BYTES = 512 * 1024; // 512 KB safe limit
const MAX_IMAGE_BYTES = 20 * 1024 * 1024; // 20 MB safe limit
const MAX_FILE_BYTES = 50 * 1024 * 1024; // 50 MB safe limit
const THUMB_MAX_WIDTH = 240;
const ALLOWED_IMAGE_EXTS = new Set([".png", ".jpg", ".jpeg", ".webp", ".gif", ".bmp", ".ico"]);

const EXCLUDED_PROCESS_NAMES = new Set([
  "keepass",
  "keepassxc",
  "bitwarden",
  "1password",
  "lastpass",
  "dashlane",
  "roboform",
]);

const SENSITIVE_PATTERNS = [
  /-----BEGIN [A-Z0-9 ]*PRIVATE KEY-----/,
  /\beyJ[A-Za-z0-9_-]{10,}\.[A-Za-z0-9_-]{10,}\.[A-Za-z0-9_-]{10,}\b/, // JWT
  /\bBearer\s+[A-Za-z0-9._-]{20,}\b/i,
  /\b(?:sk_live|rk_live|ghp|gho|github_pat|AIza|AKIA|xoxb|xoxp)_[A-Za-z0-9_-]{12,}\b/,
  /(?:password|passphrase|secret_key|api_key|private_key)\s*[:=]\s*\S{6,}/i,
];

function isSensitiveContent(text, processName = "") {
  if (!text) return false;
  const proc = (processName || "").toLowerCase().replace(/\.exe$/i, "");
  if (EXCLUDED_PROCESS_NAMES.has(proc)) {
    return true;
  }
  for (const pattern of SENSITIVE_PATTERNS) {
    if (pattern.test(text)) {
      return true;
    }
  }
  return false;
}

function formatSourceApp(processName = "") {
  const clean = (processName || "").trim().replace(/\.exe$/i, "");
  if (!clean) return "Windows";
  const map = {
    notepad: "Notepad",
    winword: "Microsoft Word",
    chrome: "Google Chrome",
    msedge: "Microsoft Edge",
    whatsapp: "WhatsApp",
    acrord32: "Adobe Acrobat",
    acrobat: "Adobe Acrobat",
    code: "VS Code",
    explorer: "File Explorer",
    mspaint: "Paint",
    snippingtool: "Snipping Tool",
  };
  return map[clean.toLowerCase()] || clean;
}

class ClipboardEngine {
  constructor({ db, clipboard, nativeImage, watcherExePath, onItemCaptured, onSensitiveSkipped }) {
    this.db = db;
    this.clipboard = clipboard;
    this.nativeImage = nativeImage;
    this.watcherExePath = watcherExePath;
    this.onItemCaptured = onItemCaptured;
    this.onSensitiveSkipped = onSensitiveSkipped;

    this.watcherProc = null;
    this.darwinTimer = null;
    this.isMonitoring = false;
    this.isAuthorized = false;
    this.ignoreNextHash = null;
    this.lastCapturedHash = null;
    this.processing = false;
  }

  setAuthorized(authorized) {
    this.isAuthorized = Boolean(authorized);
    if (!this.isAuthorized) {
      this.stopWatcher();
      this.isMonitoring = false;
    }
  }

  start() {
    if (!this.isAuthorized) return false;
    const consent = this.db.getSetting("consentGranted", false);
    if (!consent) return false;

    this.isMonitoring = true;
    this.db.setSetting("monitoringEnabled", true);
    this.startWatcher();
    return true;
  }

  pause() {
    this.isMonitoring = false;
    this.db.setSetting("monitoringEnabled", false);
    this.stopWatcher();
  }

  startWatcher() {
    if (process.platform === "darwin") {
      if (this.darwinTimer) return;
      this.darwinTimer = setInterval(() => {
        void this.handleClipboardUpdate("macOS", "");
      }, 700);
      return;
    }

    if (this.watcherProc) return;
    if (!this.watcherExePath || !fs.existsSync(this.watcherExePath)) {
      return;
    }

    this.watcherProc = spawn(this.watcherExePath, [], {
      windowsHide: true,
      stdio: ["ignore", "pipe", "ignore"],
    });

    let buffer = "";
    this.watcherProc.stdout.on("data", (chunk) => {
      buffer += chunk.toString("utf8");
      const lines = buffer.split(/\r?\n/);
      buffer = lines.pop() || "";
      for (const line of lines) {
        if (!line.trim()) continue;
        try {
          const msg = JSON.parse(line);
          if (msg.event === "clipboard_update") {
            void this.handleClipboardUpdate(msg.processName, msg.windowTitle, msg.fileDrops);
          }
        } catch {
          // Ignore malformed watcher stdout line
        }
      }
    });

    this.watcherProc.on("exit", () => {
      this.watcherProc = null;
    });
  }

  stopWatcher() {
    if (this.darwinTimer) {
      clearInterval(this.darwinTimer);
      this.darwinTimer = null;
    }
    if (this.watcherProc) {
      try {
        this.watcherProc.kill();
      } catch {
        // Ignore
      }
      this.watcherProc = null;
    }
  }

  markSelfCopyHash(hash) {
    this.ignoreNextHash = hash;
  }

  async handleClipboardUpdate(processName = "Windows", windowTitle = "", fileDrops = []) {
      if (!this.isAuthorized || !this.isMonitoring || this.processing) return;
      this.processing = true;

      try {
        // Check copied File Explorer file drops (CF_HDROP) first if provided
        if (Array.isArray(fileDrops) && fileDrops.length > 0) {
          const dropKey = crypto.createHash("sha256").update(fileDrops.join("|")).digest("hex");
          if (dropKey !== this.ignoreNextHash && dropKey !== this.lastCapturedHash) {
            this.lastCapturedHash = dropKey;
            for (const fp of fileDrops) {
              if (!fp || !fs.existsSync(fp)) continue;
              const ext = path.extname(fp).toLowerCase();
              const res = ALLOWED_IMAGE_EXTS.has(ext)
                ? this.addImageFromFile(fp, formatSourceApp(processName))
                : this.addFileFromPath(fp, formatSourceApp(processName));
              if (res?.ok && res.item) {
                this.onItemCaptured?.(res.item);
              }
            }
            return;
          }
        }

        // Retry briefly if clipboard is momentarily locked by another app
        for (let attempt = 0; attempt < 3; attempt++) {
          try {
            const captured = await this.readAndStoreClipboard(processName, windowTitle);
            if (captured) {
              this.db.enforceQuota();
              this.onItemCaptured?.(captured);
            }
            break;
          } catch {
            await new Promise((r) => setTimeout(r, 40));
          }
        }
      } finally {
        this.processing = false;
      }
    }

  async readAndStoreClipboard(processName, windowTitle) {
      // 1. Check Image first if available
      const img = this.clipboard.readImage();
      if (img && !img.isEmpty()) {
        const pngBuffer = img.toPNG();
        if (pngBuffer.length > 0 && pngBuffer.length <= MAX_IMAGE_BYTES) {
          const hash = crypto.createHash("sha256").update(pngBuffer).digest("hex");
          if (hash === this.ignoreNextHash || hash === this.lastCapturedHash) {
            this.ignoreNextHash = null;
            return null;
          }
          this.lastCapturedHash = hash;

          const id = crypto.randomUUID();
          const imagePath = path.join(this.db.imagesDir, `${id}.png`);
          const thumbnailPath = path.join(this.db.thumbsDir, `${id}.png`);
          fs.writeFileSync(imagePath, pngBuffer);

          const size = img.getSize();
          const thumbImg =
            size.width > THUMB_MAX_WIDTH
              ? img.resize({ width: THUMB_MAX_WIDTH, quality: "good" })
              : img;
          fs.writeFileSync(thumbnailPath, thumbImg.toPNG());

          return this.db.insertItem({
            id,
            type: "image",
            preview: `${size.width}×${size.height} PNG (${Math.round(pngBuffer.length / 1024)} KB)`,
            imagePath,
            thumbnailPath,
            width: size.width,
            height: size.height,
            byteSize: pngBuffer.length,
            contentHash: hash,
            sourceApp: formatSourceApp(processName),
            windowTitle: (windowTitle || "").slice(0, 120),
          });
        }
      }

      // 2. Check Unicode Text
      const rawText = this.clipboard.readText();
      if (rawText && rawText.trim().length > 0) {
        const byteSize = Buffer.byteLength(rawText, "utf8");
        const text = byteSize > MAX_TEXT_BYTES ? rawText.slice(0, MAX_TEXT_BYTES) : rawText;

        if (isSensitiveContent(text, processName)) {
          this.onSensitiveSkipped?.(formatSourceApp(processName));
          return null;
        }

        const hash = crypto.createHash("sha256").update(text).digest("hex");
        if (hash === this.ignoreNextHash || hash === this.lastCapturedHash) {
          this.ignoreNextHash = null;
          return null;
        }
        this.lastCapturedHash = hash;

        return this.db.insertItem({
          type: "text",
          content: text,
          preview: text.trim().replace(/\s+/g, " ").slice(0, 220),
          byteSize: Buffer.byteLength(text, "utf8"),
          contentHash: hash,
          sourceApp: formatSourceApp(processName),
          windowTitle: (windowTitle || "").slice(0, 120),
        });
      }

      return null;
    }

    addManualText(rawText, sourceApp = "Manual Entry") {
      if (!this.isAuthorized) return null;
      if (!rawText || !rawText.trim()) return null;
      const byteSize = Buffer.byteLength(rawText, "utf8");
      const text = byteSize > MAX_TEXT_BYTES ? rawText.slice(0, MAX_TEXT_BYTES) : rawText;
      const hash = crypto.createHash("sha256").update(text).digest("hex");

      const item = this.db.insertItem({
        type: "text",
        content: text,
        preview: text.trim().replace(/\s+/g, " ").slice(0, 220),
        byteSize: Buffer.byteLength(text, "utf8"),
        contentHash: hash,
        sourceApp,
        windowTitle: "Added manually",
      });
      this.db.enforceQuota();
      return item;
    }

    addImageFromFile(filePath, sourceApp = "Manual Import") {
      if (!this.isAuthorized) return { ok: false, error: "Companion locked." };
      if (!filePath || !fs.existsSync(filePath)) return { ok: false, error: "File not found." };

      const ext = path.extname(filePath).toLowerCase();
      if (!ALLOWED_IMAGE_EXTS.has(ext)) {
        return { ok: false, error: `Unsupported image format: ${ext || "unknown"}` };
      }

      const stat = fs.statSync(filePath);
      if (!stat.isFile() || stat.size === 0 || stat.size > MAX_IMAGE_BYTES) {
        return { ok: false, error: "Image exceeds 20 MB limit or is empty." };
      }

      if (!this.nativeImage) return { ok: false, error: "Image decoder unavailable." };
      const img = this.nativeImage.createFromPath(filePath);
      if (!img || img.isEmpty()) {
        return { ok: false, error: "Invalid or corrupted image file." };
      }

      const pngBuffer = img.toPNG();
      const hash = crypto.createHash("sha256").update(pngBuffer).digest("hex");
      const id = crypto.randomUUID();
      const imagePath = path.join(this.db.imagesDir, `${id}.png`);
      const thumbnailPath = path.join(this.db.thumbsDir, `${id}.png`);
      fs.writeFileSync(imagePath, pngBuffer);

      const size = img.getSize();
      const thumbImg =
        size.width > THUMB_MAX_WIDTH
          ? img.resize({ width: THUMB_MAX_WIDTH, quality: "good" })
          : img;
      fs.writeFileSync(thumbnailPath, thumbImg.toPNG());

      const item = this.db.insertItem({
        id,
        type: "image",
        preview: `${path.basename(filePath)} (${size.width}×${size.height})`,
        imagePath,
        thumbnailPath,
        width: size.width,
        height: size.height,
        byteSize: pngBuffer.length,
        contentHash: hash,
        sourceApp,
        windowTitle: path.basename(filePath),
      });
      this.db.enforceQuota();
      return { ok: true, item };
    }

    addFileFromPath(filePath, sourceApp = "File Import") {
      if (!this.isAuthorized) return { ok: false, error: "Companion locked." };
      if (!filePath || !fs.existsSync(filePath)) return { ok: false, error: "File not found." };

      const stat = fs.statSync(filePath);
      if (!stat.isFile()) return { ok: false, error: "Folders are not supported." };
      if (stat.size > MAX_FILE_BYTES) {
        return { ok: false, error: "File exceeds 50 MB limit." };
      }

      const rawBase = path.basename(filePath).replace(/[^a-zA-Z0-9._-]/g, "_");
      const ext = path.extname(filePath).toLowerCase();
      const id = crypto.randomUUID();
      const destPath = path.join(this.db.filesDir, `${id}_${rawBase}`);
      fs.copyFileSync(filePath, destPath);

      const fileBuf = fs.readFileSync(destPath);
      const hash = crypto.createHash("sha256").update(fileBuf).digest("hex");

      // If it's a small text file, also store a short preview snippet
      let textPreview = `${path.basename(filePath)}`;
      if ([".txt", ".md", ".json", ".csv", ".log"].includes(ext) && stat.size <= 64 * 1024) {
        textPreview = fileBuf.toString("utf8").slice(0, 500);
      }

      const item = this.db.insertItem({
        id,
        type: "file",
        content: [".txt", ".md", ".json", ".csv", ".log"].includes(ext) ? textPreview : null,
        preview: `${path.basename(filePath)} · ${Math.max(1, Math.round(stat.size / 1024))} KB`,
        filePath: destPath,
        fileName: path.basename(filePath),
        mimeType: ext.replace(/^\./, "").toUpperCase() || "FILE",
        byteSize: stat.size,
        contentHash: hash,
        sourceApp,
        windowTitle: path.basename(filePath),
      });
      this.db.enforceQuota();
      return { ok: true, item };
    }
  }

module.exports = {
  ClipboardEngine,
  isSensitiveContent,
  formatSourceApp,
  MAX_TEXT_BYTES,
  MAX_IMAGE_BYTES,
  MAX_FILE_BYTES,
};
