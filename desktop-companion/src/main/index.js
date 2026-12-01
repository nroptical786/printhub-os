const path = require("node:path");
const fs = require("node:fs");
const os = require("node:os");
const http = require("node:http");
const crypto = require("node:crypto");
const { spawn } = require("node:child_process");
const {
  app,
  BrowserWindow,
  clipboard,
  dialog,
  globalShortcut,
  ipcMain,
  Menu,
  nativeImage,
  nativeTheme,
  safeStorage,
  screen,
  shell,
  systemPreferences,
  Tray,
} = require("electron");

const { ClipboardDatabase } = require("./database");
const { ClipboardEngine } = require("./clipboard-engine");
const { LicenseManager } = require("./license-manager");
const { AppUpdater } = require("./updater");

const EXPANDED_SIZE = { width: 204, height: 350 };
const COLLAPSED_VERTICAL_SIZE = { width: 32, height: 76 };
const COLLAPSED_HORIZONTAL_SIZE = { width: 76, height: 32 };
const HEALTH_PORT = 47821;
const IMAGE_EXTS = new Set([".png", ".jpg", ".jpeg", ".webp", ".gif", ".bmp", ".ico"]);

let mainWindow = null;
let tray = null;
let db = null;
let engine = null;
let licenseManager = null;
let updater = null;
let healthServer = null;
let isExpanded = false;
let currentShortcut = "CommandOrControl+Shift+V";

function getAssetPath(filename) {
  return path.join(__dirname, "..", "..", "assets", filename);
}

function getWatcherExePath() {
  if (app.isPackaged) {
    return path.join(process.resourcesPath, "native", "clipboard-watcher.exe");
  }
  return path.join(__dirname, "..", "..", "native", "clipboard-watcher.exe");
}

function getSizeForState(edge, expanded) {
  if (expanded) return EXPANDED_SIZE;
  return edge === "top" || edge === "bottom"
    ? COLLAPSED_HORIZONTAL_SIZE
    : COLLAPSED_VERTICAL_SIZE;
}

function computeEdgeBounds(edge, expanded) {
  const size = getSizeForState(edge, expanded);
  const savedPos = db.getSetting("windowPos", null);
  const refPoint = savedPos
    ? { x: Math.round(savedPos.x), y: Math.round(savedPos.y) }
    : screen.getPrimaryDisplay().workArea;
  const display = screen.getDisplayNearestPoint(refPoint);
  const wa = display.workArea;

  let x = wa.x;
  let y = wa.y + Math.round((wa.height - size.height) / 2);

  if (edge === "left") {
    x = wa.x;
    const baseY = savedPos?.y ?? y;
    y = Math.max(wa.y, Math.min(baseY, wa.y + wa.height - size.height));
  } else if (edge === "right") {
    x = wa.x + wa.width - size.width;
    const baseY = savedPos?.y ?? y;
    y = Math.max(wa.y, Math.min(baseY, wa.y + wa.height - size.height));
  } else if (edge === "top") {
    const baseX = savedPos?.x ?? wa.x + Math.round((wa.width - size.width) / 2);
    x = Math.max(wa.x, Math.min(baseX, wa.x + wa.width - size.width));
    y = wa.y;
  } else if (edge === "bottom") {
    const baseX = savedPos?.x ?? wa.x + Math.round((wa.width - size.width) / 2);
    x = Math.max(wa.x, Math.min(baseX, wa.x + wa.width - size.width));
    y = wa.y + wa.height - size.height;
  }

  return {
    x: Math.round(x),
    y: Math.round(y),
    width: size.width,
    height: size.height,
  };
}

function createWindow() {
  const edge = db.getSetting("dockEdge", "left");
  const savedExpanded = db.getSetting("isExpanded", false);
  isExpanded = Boolean(savedExpanded);
  const bounds = computeEdgeBounds(edge, isExpanded);

  const iconPath = getAssetPath("icon.png");
  mainWindow = new BrowserWindow({
    width: bounds.width,
    height: bounds.height,
    x: bounds.x,
    y: bounds.y,
    frame: false,
    transparent: true,
    alwaysOnTop: db.getSetting("alwaysOnTop", true),
    resizable: false,
    skipTaskbar: true,
    hasShadow: false,
    focusable: true,
    icon: fs.existsSync(iconPath) ? iconPath : undefined,
    webPreferences: {
      preload: path.join(__dirname, "preload.js"),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: false,
    },
  });

  mainWindow.setAlwaysOnTop(db.getSetting("alwaysOnTop", true), "screen-saver");
  mainWindow.loadFile(path.join(__dirname, "..", "renderer", "index.html"));

  mainWindow.on("moved", () => {
    if (!mainWindow || mainWindow.isDestroyed()) return;
    if (db.getSetting("rememberPosition", true)) {
      const [x, y] = mainWindow.getPosition();
      db.setSetting("windowPos", { x, y });
    }
  });

  const reposition = () => {
    if (!mainWindow || mainWindow.isDestroyed()) return;
    const currentEdge = db.getSetting("dockEdge", "left");
    mainWindow.setBounds(computeEdgeBounds(currentEdge, isExpanded));
  };

  screen.on("display-metrics-changed", reposition);
  screen.on("display-added", reposition);
  screen.on("display-removed", reposition);
}

function setWindowExpanded(expanded) {
  isExpanded = Boolean(expanded);
  db.setSetting("isExpanded", isExpanded);
  if (!mainWindow || mainWindow.isDestroyed()) return;
  const edge = db.getSetting("dockEdge", "left");
  const bounds = computeEdgeBounds(edge, isExpanded);
  mainWindow.setBounds(bounds);
  if (db.getSetting("rememberPosition", true)) {
    db.setSetting("windowPos", { x: bounds.x, y: bounds.y });
  }
}

function registerGlobalShortcut(accelerator) {
  globalShortcut.unregisterAll();
  const acc = accelerator || "CommandOrControl+Shift+V";
  try {
    const ok = globalShortcut.register(acc, () => {
      if (!mainWindow || mainWindow.isDestroyed()) return;
      if (!mainWindow.isVisible()) {
        mainWindow.show();
      }
      setWindowExpanded(!isExpanded);
      mainWindow.focus();
      mainWindow.webContents.send("window:expanded-sync", isExpanded);
    });
    if (ok) {
      currentShortcut = acc;
      db.setSetting("globalShortcut", acc);
    }
    return ok;
  } catch {
    return false;
  }
}

function createTray() {
  const trayPath = getAssetPath("tray-icon.png");
  const icon = fs.existsSync(trayPath)
    ? nativeImage.createFromPath(trayPath)
    : nativeImage.createFromDataURL(
      "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAABAAAAAQCAYAAAAf8/9hAAAAWUlEQVR42mNgGAWjYBSMAggw/P///38DEwMDQysDA8N/BgYGRgYGBgZGBgYGJgYGBhYgBgYGRiYGBgYWIAYGBkYmBgYGFiAGBgZGJgYGBhYgBgYGRiYGBgYWIAAALt8I8bJ8e6IAAAAASUVORK5CYII=",
    );
  tray = new Tray(icon);
  tray.setToolTip("Print Hub Clipboard Companion");
  const menu = Menu.buildFromTemplate([
    {
      label: "Toggle Handheld Device",
      click: () => {
        if (!mainWindow) return;
        mainWindow.show();
        setWindowExpanded(!isExpanded);
        mainWindow.webContents.send("window:expanded-sync", isExpanded);
      },
    },
    {
      label: "Reset to Left Edge",
      click: () => {
        db.setSetting("dockEdge", "left");
        db.setSetting("windowPos", null);
        if (mainWindow && !mainWindow.isDestroyed()) {
          mainWindow.setBounds(computeEdgeBounds("left", isExpanded));
          mainWindow.webContents.send("settings:edge-sync", "left");
        }
      },
    },
    { type: "separator" },
    {
      label: "Quit Print Hub Companion",
      click: () => {
        engine?.stopWatcher();
        app.quit();
      },
    },
  ]);
  tray.setContextMenu(menu);
  tray.on("click", () => {
    if (!mainWindow) return;
    mainWindow.show();
    setWindowExpanded(!isExpanded);
    mainWindow.webContents.send("window:expanded-sync", isExpanded);
  });
}

function startHealthServer() {
  healthServer = http.createServer((req, res) => {
    res.setHeader("Access-Control-Allow-Origin", "*");
    res.setHeader("Access-Control-Allow-Methods", "GET, OPTIONS");
    if (req.method === "OPTIONS") {
      res.writeHead(204);
      res.end();
      return;
    }
    if (req.url === "/health" && req.method === "GET") {
      res.writeHead(200, { "Content-Type": "application/json", "Cache-Control": "no-store" });
      res.end(
        JSON.stringify({
          ok: true,
          app: "Print Hub Companion",
          version: app.getVersion(),
          unlocked: Boolean(licenseManager?.state?.unlocked),
          monitoring: Boolean(engine?.isMonitoring),
        }),
      );
      return;
    }
    res.writeHead(404);
    res.end();
  });
  healthServer.on("error", () => { });
  healthServer.listen(HEALTH_PORT, "127.0.0.1");
}

function getAllSettings() {
  let launchOnStartup = false;
  try {
    launchOnStartup = Boolean(app.getLoginItemSettings().openAtLogin);
  } catch {
    launchOnStartup = false;
  }
  const macAccessibilityGranted =
    process.platform === "darwin" && systemPreferences?.isTrustedAccessibilityClient
      ? systemPreferences.isTrustedAccessibilityClient(false)
      : true;

  return {
    consentGranted: db.getSetting("consentGranted", false),
    monitoringEnabled: engine.isMonitoring,
    alwaysOnTop: db.getSetting("alwaysOnTop", true),
    isExpanded,
    dockEdge: db.getSetting("dockEdge", "left"),
    theme: db.getSetting("theme", "system"),
    systemDark: nativeTheme.shouldUseDarkColors,
    reducedMotion: db.getSetting("reducedMotion", false),
    autoCollapse: db.getSetting("autoCollapse", false),
    rememberPosition: db.getSetting("rememberPosition", true),
    launchOnStartup,
    macAccessibilityGranted,
    platform: process.platform,
    globalShortcut: currentShortcut,
    serverUrl: db.getSetting("serverUrl", "https://os-main-blush.vercel.app"),
    appVersion: app.getVersion(),
  };
}

function registerIpcHandlers() {
  ipcMain.handle("window:set-expanded", (_e, expanded) => {
    setWindowExpanded(expanded);
    return isExpanded;
  });

  ipcMain.handle("window:set-edge", (_e, edge) => {
    const valid = ["left", "right", "top", "bottom"].includes(edge) ? edge : "left";
    db.setSetting("dockEdge", valid);
    db.setSetting("windowPos", null);
    if (mainWindow && !mainWindow.isDestroyed()) {
      mainWindow.setBounds(computeEdgeBounds(valid, isExpanded));
    }
    return valid;
  });

  ipcMain.handle("window:minimize", () => {
    mainWindow?.minimize();
  });

  ipcMain.handle("window:hide", () => {
    mainWindow?.hide();
  });

  ipcMain.handle("window:set-always-on-top", (_e, pinned) => {
    const val = Boolean(pinned);
    db.setSetting("alwaysOnTop", val);
    mainWindow?.setAlwaysOnTop(val, "screen-saver");
    return val;
  });

  ipcMain.handle("window:move-by", (_e, dx, dy) => {
    if (!mainWindow || mainWindow.isDestroyed()) return;
    const edge = db.getSetting("dockEdge", "left");
    const [x, y] = mainWindow.getPosition();
    const [w, h] = mainWindow.getSize();
    const display = screen.getDisplayNearestPoint({ x, y });
    const wa = display.workArea;

    let nextX = x;
    let nextY = y;
    if (edge === "left" || edge === "right") {
      nextY = Math.max(wa.y, Math.min(y + dy, wa.y + wa.height - h));
    } else {
      nextX = Math.max(wa.x, Math.min(x + dx, wa.x + wa.width - w));
    }
    mainWindow.setPosition(Math.round(nextX), Math.round(nextY));
  });

  // License & Auth
  ipcMain.handle("license:get-state", () => licenseManager.state);

  ipcMain.handle("license:login", async (_e, { email, password, serverUrl }) => {
    return licenseManager.login(email, password, serverUrl);
  });

  ipcMain.handle("license:verify-now", async () => {
    await licenseManager.verifyOrRefresh();
    return licenseManager.state;
  });

  ipcMain.handle("license:sign-out", () => {
    engine.setAuthorized(false);
    licenseManager.signOut();
    return licenseManager.state;
  });

  ipcMain.handle("license:device-info", () => licenseManager.getDeviceInfo());
  ipcMain.handle("license:devices", () => licenseManager.listDevices());
  ipcMain.handle("license:revoke-device", (_e, deviceId) => licenseManager.revokeDevice(deviceId));
  ipcMain.handle("license:rename-device", (_e, deviceId, name) =>
    licenseManager.renameDevice(deviceId, name),
  );

  // Settings & Consent
  ipcMain.handle("settings:get", () => getAllSettings());

  ipcMain.handle("settings:set-startup", (_e, enabled) => {
    const val = Boolean(enabled);
    try {
      app.setLoginItemSettings({ openAtLogin: val });
    } catch {
      // Ignore in unsupported environments
    }
    return getAllSettings();
  });

  ipcMain.handle("settings:update-pref", (_e, key, value) => {
    const allowed = new Set([
      "theme",
      "reducedMotion",
      "autoCollapse",
      "rememberPosition",
      "serverUrl",
    ]);
    if (!allowed.has(key)) return getAllSettings();
    db.setSetting(key, value);
    return getAllSettings();
  });

  ipcMain.handle("settings:grant-consent", (_e, granted) => {
    const val = Boolean(granted);
    db.setSetting("consentGranted", val);
    if (val && licenseManager.state.unlocked) {
      engine.start();
    } else if (!val) {
      engine.pause();
    }
    return { consentGranted: val, monitoringEnabled: engine.isMonitoring };
  });

  ipcMain.handle("clipboard:toggle-monitoring", (_e, enabled) => {
    if (!licenseManager.state.unlocked) return false;
    if (enabled) {
      return engine.start();
    }
    engine.pause();
    return false;
  });

  ipcMain.handle("settings:set-shortcut", (_e, accelerator) => {
    return registerGlobalShortcut(accelerator);
  });

  // Clipboard CRUD (blocked when locked)
  ipcMain.handle("clipboard:list", (_e, query) => {
    if (!licenseManager.state.unlocked) return [];
    return db.listItems(query);
  });

  ipcMain.handle("clipboard:add-text", (_e, text, sourceApp) => {
    if (!licenseManager.state.unlocked) return null;
    return engine.addManualText(text, sourceApp || "Manual Entry");
  });

  ipcMain.handle("clipboard:open-notepad", () => {
    if (!licenseManager.state.unlocked) return { ok: false };
    try {
      const tmpDir = path.join(app.getPath("temp"), "PrintHubCompanionEditor");
      fs.mkdirSync(tmpDir, { recursive: true });
      const tmpFile = path.join(tmpDir, `note-${Date.now()}.txt`);
      fs.writeFileSync(tmpFile, "", "utf8");
      const proc = spawn("notepad.exe", [tmpFile], { detached: false });
      proc.on("exit", () => {
        try {
          if (fs.existsSync(tmpFile)) {
            const content = fs.readFileSync(tmpFile, "utf8");
            if (content && content.trim()) {
              const item = engine.addManualText(content, "Notepad");
              if (item) {
                mainWindow?.webContents.send("clipboard:captured", item);
              }
            }
            fs.unlinkSync(tmpFile);
          }
        } catch {
          // Ignore cleanup error
        }
      });
      return { ok: true };
    } catch (err) {
      return { ok: false, error: err?.message || "Could not launch Notepad." };
    }
  });

  ipcMain.handle("clipboard:pick-images", async () => {
    if (!licenseManager.state.unlocked) return { ok: false, added: [] };
    const { canceled, filePaths } = await dialog.showOpenDialog(mainWindow, {
      title: "Add Images to Print Hub Companion",
      properties: ["openFile", "multiSelections"],
      filters: [
        { name: "Images", extensions: ["png", "jpg", "jpeg", "webp", "gif", "bmp"] },
      ],
    });
    if (canceled || !filePaths.length) return { ok: false, added: [] };

    const added = [];
    const errors = [];
    for (const fp of filePaths) {
      const res = engine.addImageFromFile(fp, "Manual Import");
      if (res.ok) added.push(res.item);
      else errors.push(res.error);
    }
    return { ok: added.length > 0, added, errors };
  });

  ipcMain.handle("clipboard:pick-files", async () => {
    if (!licenseManager.state.unlocked) return { ok: false, added: [] };
    const { canceled, filePaths } = await dialog.showOpenDialog(mainWindow, {
      title: "Add Images or Files to Print Hub Companion",
      properties: ["openFile", "multiSelections"],
    });
    if (canceled || !filePaths.length) return { ok: false, added: [] };

    const added = [];
    const errors = [];
    for (const fp of filePaths) {
      const ext = path.extname(String(fp)).toLowerCase();
      const res = IMAGE_EXTS.has(ext)
        ? engine.addImageFromFile(fp, "Manual Import")
        : engine.addFileFromPath(fp, "File Import");
      if (res.ok) added.push(res.item);
      else errors.push(res.error);
    }
    return { ok: added.length > 0, added, errors };
  });

  ipcMain.handle("clipboard:import-paths", (_e, filePaths) => {
    if (!licenseManager.state.unlocked || !Array.isArray(filePaths)) {
      return { ok: false, added: [], errors: [] };
    }
    const added = [];
    const errors = [];
    for (const fp of filePaths) {
      const ext = path.extname(String(fp)).toLowerCase();
      const res = IMAGE_EXTS.has(ext)
        ? engine.addImageFromFile(fp, "Drag & Drop")
        : engine.addFileFromPath(fp, "Drag & Drop");
      if (res.ok) added.push(res.item);
      else errors.push(res.error);
    }
    return { ok: added.length > 0, added, errors };
  });

  ipcMain.handle("clipboard:open-item", async (_e, id) => {
    if (!licenseManager.state.unlocked) return false;
    const item = db.getById(id);
    if (!item) return false;
    const target = item.type === "file" ? item.filePath : item.imagePath;
    if (!target || !fs.existsSync(target)) return false;
    const err = await shell.openPath(target);
    return err === "";
  });

  ipcMain.handle("clipboard:copy-item", (_e, id) => {
    if (!licenseManager.state.unlocked) return false;
    const item = db.getById(id);
    if (!item) return false;

    engine.markSelfCopyHash(item.contentHash);
    if (item.type === "text" && item.content) {
      clipboard.writeText(item.content);
      return true;
    }
    if (item.type === "image" && item.imagePath && fs.existsSync(item.imagePath)) {
      const img = nativeImage.createFromPath(item.imagePath);
      clipboard.writeImage(img);
      return true;
    }
    if (item.type === "file" && item.filePath) {
      clipboard.writeText(item.filePath);
      return true;
    }
    return false;
  });

  ipcMain.handle("clipboard:copy-multiple", (_e, ids) => {
    if (!licenseManager.state.unlocked || !Array.isArray(ids)) return false;
    const texts = ids
      .map((id) => db.getById(id))
      .filter((item) => item && item.type === "text" && item.content)
      .map((item) => item.content);
    if (texts.length === 0) return false;
    const combined = texts.join("\n\n");
    const hash = crypto.createHash("sha256").update(combined).digest("hex");
    engine.markSelfCopyHash(hash);
    clipboard.writeText(combined);
    return true;
  });

  ipcMain.handle("clipboard:toggle-pin", (_e, id) => {
    if (!licenseManager.state.unlocked) return null;
    return db.togglePin(id);
  });

  ipcMain.handle("clipboard:delete-item", (_e, id) => {
    if (!licenseManager.state.unlocked) return false;
    return db.deleteItem(id);
  });

  ipcMain.handle("clipboard:clear-history", (_e, keepPinned = true) => {
    if (!licenseManager.state.unlocked) return 0;
    return db.clearHistory({ keepPinned });
  });

  ipcMain.handle("clipboard:stats", () => {
    if (!licenseManager.state.unlocked) return null;
    return db.getStorageStats();
  });

  ipcMain.handle("clipboard:export", async () => {
    if (!licenseManager.state.unlocked) return { ok: false };
    const { filePath } = await dialog.showSaveDialog(mainWindow, {
      title: "Export Print Hub Clipboard Backup",
      defaultPath: `printhub-clipboard-backup-${Date.now()}.json`,
      filters: [{ name: "JSON Backup", extensions: ["json"] }],
    });
    if (!filePath) return { ok: false };
    fs.writeFileSync(filePath, JSON.stringify(db.exportBackupJson(), null, 2), "utf8");
    return { ok: true, filePath };
  });

  ipcMain.on("clipboard:start-drag-image", (event, id) => {
    if (!licenseManager.state.unlocked) return;
    const item = db.getById(id);
    if (!item) return;

    if (item.type === "image" && item.imagePath && fs.existsSync(item.imagePath)) {
      const thumb =
        item.thumbnailPath && fs.existsSync(item.thumbnailPath)
          ? nativeImage.createFromPath(item.thumbnailPath)
          : nativeImage.createFromPath(item.imagePath).resize({ width: 96 });
      event.sender.startDrag({ file: item.imagePath, icon: thumb });
      return;
    }

    if (item.type === "file" && item.filePath && fs.existsSync(item.filePath)) {
      const iconPath = getAssetPath("tray-icon.png");
      const icon = fs.existsSync(iconPath)
        ? nativeImage.createFromPath(iconPath)
        : nativeImage.createEmpty();
      event.sender.startDrag({ file: item.filePath, icon });
    }
  });

  // External links
  ipcMain.handle("shell:open-external", async (_e, url) => {
    try {
      const u = new URL(url);
      if (u.protocol === "http:" || u.protocol === "https:") {
        await shell.openExternal(url);
        return true;
      }
    } catch {
      // Ignore invalid URL
    }
    return false;
  });

  // App Updates
  ipcMain.handle("updater:check", () => {
    const serverUrl = db.getSetting("serverUrl", "https://os-main-blush.vercel.app");
    return updater.checkForUpdates(serverUrl);
  });

  ipcMain.handle("updater:download", () => {
    return updater.downloadUpdate();
  });

  ipcMain.handle("updater:install-and-restart", async () => {
    if (!updater.downloadedInstallerPath || !fs.existsSync(updater.downloadedInstallerPath)) {
      return { ok: false, error: "Verified installer not found." };
    }
    const err = await shell.openPath(updater.downloadedInstallerPath);
    if (err) return { ok: false, error: err };
    setTimeout(() => app.quit(), 400);
    return { ok: true };
  });
}

const singleLock = app.requestSingleInstanceLock();
if (!singleLock) {
  app.quit();
} else {
  app.on("second-instance", () => {
    if (mainWindow) {
      if (!mainWindow.isVisible()) mainWindow.show();
      setWindowExpanded(true);
      mainWindow.focus();
      mainWindow.webContents.send("window:expanded-sync", true);
    }
  });

  app.whenReady().then(async () => {
    const baseDir = path.join(app.getPath("appData"), "PrintHubCompanion");
    db = new ClipboardDatabase(baseDir);
    await db.init();

    engine = new ClipboardEngine({
      db,
      clipboard,
      nativeImage,
      watcherExePath: getWatcherExePath(),
      onItemCaptured: (item) => {
        mainWindow?.webContents.send("clipboard:captured", item);
      },
      onSensitiveSkipped: (sourceApp) => {
        mainWindow?.webContents.send("clipboard:sensitive-skipped", sourceApp);
      },
    });

    licenseManager = new LicenseManager({
      baseDir,
      db,
      safeStorage,
      appVersion: app.getVersion(),
      onStateChange: (state) => {
        engine.setAuthorized(state.unlocked);
        if (
          state.unlocked &&
          db.getSetting("consentGranted", false) &&
          db.getSetting("monitoringEnabled", true)
        ) {
          engine.start();
        }
        mainWindow?.webContents.send("license:changed", state);
      },
    });

    updater = new AppUpdater({
      currentVersion: app.getVersion(),
      tempDir: os.tmpdir(),
      onProgress: (progress) => {
        mainWindow?.webContents.send("updater:progress", progress);
      },
    });

    registerIpcHandlers();
    createWindow();
    createTray();
    registerGlobalShortcut(db.getSetting("globalShortcut", "CommandOrControl+Shift+V"));
    startHealthServer();
    nativeTheme.on("updated", () => {
      mainWindow?.webContents.send("theme:system-changed", nativeTheme.shouldUseDarkColors);
    });
    await licenseManager.init();
  });

  app.on("will-quit", () => {
    globalShortcut.unregisterAll();
    engine?.stopWatcher();
    healthServer?.close();
  });
}
