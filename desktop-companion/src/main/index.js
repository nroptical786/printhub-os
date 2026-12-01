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
const { PrinterEngine } = require("./printer-engine");

const SIZE_PRESETS = {
  small: {
    vertical: { width: 150, height: 266 },
    horizontal: { width: 276, height: 148 },
  },
  medium: {
    vertical: { width: 172, height: 326 },
    horizontal: { width: 344, height: 172 },
  },
  large: {
    vertical: { width: 222, height: 416 },
    horizontal: { width: 440, height: 214 },
  },
};

const SETTINGS_PANEL_SIZE = { width: 356, height: 520 };
const HANDLE_SPACE = 26;
const SHADOW_PAD = 12;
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
let printerEngine = null;
let healthServer = null;
let isExpanded = false;
let isSettingsMode = false;
let currentShortcut = "CommandOrControl+Shift+V";
let updateCheckTimer = null;
let printerSyncTimer = null;

function getAssetPath(filename) {
  return path.join(__dirname, "..", "..", "assets", filename);
}

function getWatcherExePath() {
  if (app.isPackaged) {
    return path.join(process.resourcesPath, "native", "clipboard-watcher.exe");
  }
  return path.join(__dirname, "..", "..", "native", "clipboard-watcher.exe");
}

function isHorizontalEdge(edge) {
  return edge === "top" || edge === "bottom";
}

function getActiveDeviceDimensions(edge) {
  const horiz = isHorizontalEdge(edge);
  const preset = db.getSetting("sizePreset", "medium");
  const wa = screen.getPrimaryDisplay().workArea;

  if (preset === "custom") {
    const fallback = horiz ? SIZE_PRESETS.medium.horizontal : SIZE_PRESETS.medium.vertical;
    const saved = db.getSetting(horiz ? "customSizeHorizontal" : "customSizeVertical", fallback);
    const maxW = Math.round(wa.width * 0.85);
    const maxH = Math.round(wa.height * 0.85);
    return {
      width: Math.max(horiz ? 250 : 140, Math.min(Number(saved.width) || fallback.width, maxW)),
      height: Math.max(horiz ? 136 : 240, Math.min(Number(saved.height) || fallback.height, maxH)),
    };
  }

  const p = SIZE_PRESETS[preset] || SIZE_PRESETS.medium;
  return horiz ? { ...p.horizontal } : { ...p.vertical };
}

function getWindowSizeForState(edge, expanded, settingsMode = false) {
  if (!expanded) {
    return isHorizontalEdge(edge) ? COLLAPSED_HORIZONTAL_SIZE : COLLAPSED_VERTICAL_SIZE;
  }
  const wa = screen.getPrimaryDisplay().workArea;
  if (settingsMode) {
    const targetW = Math.min(SETTINGS_PANEL_SIZE.width, wa.width - 28);
    const targetH = Math.min(SETTINGS_PANEL_SIZE.height, wa.height - 28);
    return isHorizontalEdge(edge)
      ? { width: targetW + SHADOW_PAD, height: targetH + HANDLE_SPACE + SHADOW_PAD }
      : { width: targetW + HANDLE_SPACE + SHADOW_PAD, height: targetH + SHADOW_PAD };
  }

  const dev = getActiveDeviceDimensions(edge);
  return isHorizontalEdge(edge)
    ? { width: dev.width + SHADOW_PAD, height: dev.height + HANDLE_SPACE + SHADOW_PAD }
    : { width: dev.width + HANDLE_SPACE + SHADOW_PAD, height: dev.height + SHADOW_PAD };
}

function computeAnchoredBounds(edge, expanded, settingsMode = false) {
  const size = getWindowSizeForState(edge, expanded, settingsMode);
  const anchor = db.getSetting("pillAnchor", null);
  const refPoint = anchor
    ? { x: Math.round(anchor.refX || 0), y: Math.round(anchor.refY || 0) }
    : screen.getPrimaryDisplay().workArea;
  const display = screen.getDisplayNearestPoint(refPoint);
  const wa = display.workArea;

  const centerY = anchor?.centerY ?? wa.y + Math.round(wa.height / 2);
  const centerX = anchor?.centerX ?? wa.x + Math.round(wa.width / 2);

  let x = wa.x;
  let y = wa.y;

  if (edge === "left") {
    x = wa.x;
    y = Math.max(wa.y, Math.min(centerY - Math.round(size.height / 2), wa.y + wa.height - size.height));
  } else if (edge === "right") {
    x = wa.x + wa.width - size.width;
    y = Math.max(wa.y, Math.min(centerY - Math.round(size.height / 2), wa.y + wa.height - size.height));
  } else if (edge === "top") {
    x = Math.max(wa.x, Math.min(centerX - Math.round(size.width / 2), wa.x + wa.width - size.width));
    y = wa.y;
  } else if (edge === "bottom") {
    x = Math.max(wa.x, Math.min(centerX - Math.round(size.width / 2), wa.x + wa.width - size.width));
    y = wa.y + wa.height - size.height;
  }

  return {
    x: Math.round(x),
    y: Math.round(y),
    width: Math.round(size.width),
    height: Math.round(size.height),
  };
}

function savePillAnchorFromWindow() {
  if (!mainWindow || mainWindow.isDestroyed()) return;
  const [x, y] = mainWindow.getPosition();
  const [w, h] = mainWindow.getSize();
  db.setSetting("pillAnchor", {
    refX: x + Math.round(w / 2),
    refY: y + Math.round(h / 2),
    centerX: x + Math.round(w / 2),
    centerY: y + Math.round(h / 2),
  });
}

function applyWindowLayout() {
  if (!mainWindow || mainWindow.isDestroyed()) return;
  const edge = db.getSetting("dockEdge", "left");
  const bounds = computeAnchoredBounds(edge, isExpanded, isSettingsMode);
  mainWindow.setBounds(bounds);
}

function createWindow() {
  const edge = db.getSetting("dockEdge", "left");
  const savedExpanded = db.getSetting("isExpanded", false);
  isExpanded = Boolean(savedExpanded);
  isSettingsMode = false;
  const bounds = computeAnchoredBounds(edge, isExpanded, false);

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

  const reposition = () => applyWindowLayout();
  screen.on("display-metrics-changed", reposition);
  screen.on("display-added", reposition);
  screen.on("display-removed", reposition);
}

function setWindowExpanded(expanded, settingsMode = isSettingsMode) {
  isExpanded = Boolean(expanded);
  isSettingsMode = Boolean(settingsMode && isExpanded);
  db.setSetting("isExpanded", isExpanded);
  applyWindowLayout();
}

function registerGlobalShortcut(accelerator) {
  globalShortcut.unregisterAll();
  const acc = accelerator || "CommandOrControl+Shift+V";
  try {
    const ok = globalShortcut.register(acc, () => {
      if (!mainWindow || mainWindow.isDestroyed()) return;
      if (!mainWindow.isVisible()) mainWindow.show();
      setWindowExpanded(!isExpanded, false);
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
      label: "Toggle Floating Clipboard",
      click: () => {
        if (!mainWindow) return;
        mainWindow.show();
        setWindowExpanded(!isExpanded, false);
        mainWindow.webContents.send("window:expanded-sync", isExpanded);
      },
    },
    {
      label: "Reset to Left Edge",
      click: () => {
        db.setSetting("dockEdge", "left");
        db.setSetting("pillAnchor", null);
        applyWindowLayout();
        mainWindow?.webContents.send("settings:edge-sync", "left");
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
    setWindowExpanded(!isExpanded, false);
    mainWindow.webContents.send("window:expanded-sync", isExpanded);
  });
}

function startHealthServer() {
  healthServer = http.createServer(async (req, res) => {
    res.setHeader("Access-Control-Allow-Origin", "*");
    res.setHeader("Access-Control-Allow-Methods", "GET, OPTIONS");
    res.setHeader("Access-Control-Allow-Headers", "Content-Type, Authorization");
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
          printerCount: printerEngine?.cachedPrinters?.length || 0,
        }),
      );
      return;
    }
    if (req.url === "/printers" && req.method === "GET") {
      if (!licenseManager?.state?.unlocked) {
        res.writeHead(401, { "Content-Type": "application/json", "Cache-Control": "no-store" });
        res.end(JSON.stringify({ ok: false, error: "Companion locked or unauthenticated" }));
        return;
      }
      const printers = await printerEngine.detectPrinters();
      res.writeHead(200, { "Content-Type": "application/json", "Cache-Control": "no-store" });
      res.end(JSON.stringify({ ok: true, printers }));
      return;
    }
    res.writeHead(404);
    res.end();
  });
  healthServer.on("error", () => {});
  healthServer.listen(HEALTH_PORT, "127.0.0.1");
}

async function syncPrintersToServer() {
  if (!licenseManager?.state?.unlocked || !printerEngine) return [];
  const printers = await printerEngine.detectPrinters();
  const token = licenseManager.getAccessToken();
  const serverUrl = (db.getSetting("serverUrl", "https://os-main-blush.vercel.app") || "").replace(/\/$/, "");
  if (token && serverUrl) {
    try {
      await fetch(`${serverUrl}/api/companion/printers`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ action: "sync_detected", printers }),
      });
    } catch {
      // Ignore transient network errors
    }
  }
  return printers;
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

  const dockEdge = db.getSetting("dockEdge", "left");
  const sizePreset = db.getSetting("sizePreset", "medium");
  const deviceSize = getActiveDeviceDimensions(dockEdge);

  return {
    consentGranted: db.getSetting("consentGranted", false),
    monitoringEnabled: engine.isMonitoring,
    alwaysOnTop: db.getSetting("alwaysOnTop", true),
    isExpanded,
    isSettingsMode,
    dockEdge,
    orientation: isHorizontalEdge(dockEdge) ? "horizontal" : "vertical",
    sizePreset,
    deviceSize,
    customSizeVertical: db.getSetting("customSizeVertical", SIZE_PRESETS.medium.vertical),
    customSizeHorizontal: db.getSetting("customSizeHorizontal", SIZE_PRESETS.medium.horizontal),
    theme: db.getSetting("theme", "system"),
    systemDark: nativeTheme.shouldUseDarkColors,
    reducedMotion: db.getSetting("reducedMotion", false),
    autoCollapse: db.getSetting("autoCollapse", false),
    autoCheckUpdates: db.getSetting("autoCheckUpdates", true),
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
  ipcMain.handle("window:set-expanded", (_e, expanded, settingsMode = false) => {
    setWindowExpanded(expanded, settingsMode);
    return { isExpanded, isSettingsMode, settings: getAllSettings() };
  });

  ipcMain.handle("window:set-settings-mode", (_e, settingsMode) => {
    if (!isExpanded) return getAllSettings();
    isSettingsMode = Boolean(settingsMode);
    applyWindowLayout();
    return getAllSettings();
  });

  ipcMain.handle("window:set-edge", (_e, edge) => {
    const valid = ["left", "right", "top", "bottom"].includes(edge) ? edge : "left";
    db.setSetting("dockEdge", valid);
    applyWindowLayout();
    return getAllSettings();
  });

  ipcMain.handle("window:set-size-preset", (_e, preset) => {
    const valid = ["small", "medium", "large", "custom"].includes(preset) ? preset : "medium";
    db.setSetting("sizePreset", valid);
    if (valid === "medium") {
      db.setSetting("customSizeVertical", SIZE_PRESETS.medium.vertical);
      db.setSetting("customSizeHorizontal", SIZE_PRESETS.medium.horizontal);
    }
    applyWindowLayout();
    return getAllSettings();
  });

  ipcMain.handle("window:resize-custom", (_e, { width, height }) => {
    const edge = db.getSetting("dockEdge", "left");
    const horiz = isHorizontalEdge(edge);
    const wa = screen.getPrimaryDisplay().workArea;
    const minW = horiz ? 250 : 140;
    const minH = horiz ? 136 : 240;
    const maxW = Math.round(wa.width * 0.85);
    const maxH = Math.round(wa.height * 0.85);

    const next = {
      width: Math.max(minW, Math.min(Math.round(Number(width) || 172), maxW)),
      height: Math.max(minH, Math.min(Math.round(Number(height) || 326), maxH)),
    };
    db.setSetting("sizePreset", "custom");
    db.setSetting(horiz ? "customSizeHorizontal" : "customSizeVertical", next);
    applyWindowLayout();
    return getAllSettings();
  });

  ipcMain.handle("window:step-size", (_e, delta) => {
    const edge = db.getSetting("dockEdge", "left");
    const horiz = isHorizontalEdge(edge);
    const curr = getActiveDeviceDimensions(edge);
    const step = Number(delta) || 16;
    const wa = screen.getPrimaryDisplay().workArea;
    const next = {
      width: Math.max(horiz ? 250 : 140, Math.min(curr.width + step, Math.round(wa.width * 0.85))),
      height: Math.max(horiz ? 136 : 240, Math.min(curr.height + Math.round(step * 1.25), Math.round(wa.height * 0.85))),
    };
    db.setSetting("sizePreset", "custom");
    db.setSetting(horiz ? "customSizeHorizontal" : "customSizeVertical", next);
    applyWindowLayout();
    return getAllSettings();
  });

  ipcMain.handle("window:minimize", () => mainWindow?.minimize());
  ipcMain.handle("window:hide", () => mainWindow?.hide());

  ipcMain.handle("window:set-always-on-top", (_e, pinned) => {
    const val = Boolean(pinned);
    db.setSetting("alwaysOnTop", val);
    mainWindow?.setAlwaysOnTop(val, "screen-saver");
    return val;
  });

  ipcMain.handle("window:move-by", (_e, dx, dy) => {
    if (!mainWindow || mainWindow.isDestroyed()) return;
    const [x, y] = mainWindow.getPosition();
    const [w, h] = mainWindow.getSize();
    const display = screen.getDisplayNearestPoint({ x: x + Math.round(w / 2), y: y + Math.round(h / 2) });
    const wa = display.workArea;
    const nextX = Math.max(wa.x, Math.min(x + dx, wa.x + wa.width - w));
    const nextY = Math.max(wa.y, Math.min(y + dy, wa.y + wa.height - h));
    mainWindow.setPosition(Math.round(nextX), Math.round(nextY));
  });

  ipcMain.handle("window:snap-to-nearest-edge", () => {
    if (!mainWindow || mainWindow.isDestroyed()) return getAllSettings();
    const [x, y] = mainWindow.getPosition();
    const [w, h] = mainWindow.getSize();
    const cx = x + Math.round(w / 2);
    const cy = y + Math.round(h / 2);
    const display = screen.getDisplayNearestPoint({ x: cx, y: cy });
    const wa = display.workArea;

    const distances = [
      { edge: "left", d: Math.abs(x - wa.x) },
      { edge: "right", d: Math.abs(wa.x + wa.width - (x + w)) },
      { edge: "top", d: Math.abs(y - wa.y) },
      { edge: "bottom", d: Math.abs(wa.y + wa.height - (y + h)) },
    ].sort((a, b) => a.d - b.d);

    const bestEdge = distances[0].edge;
    db.setSetting("dockEdge", bestEdge);
    db.setSetting("pillAnchor", { refX: cx, refY: cy, centerX: cx, centerY: cy });
    applyWindowLayout();
    return getAllSettings();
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
    } catch {}
    return getAllSettings();
  });

  ipcMain.handle("settings:update-pref", (_e, key, value) => {
    const allowed = new Set([
      "theme",
      "reducedMotion",
      "autoCollapse",
      "autoCheckUpdates",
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
    if (enabled) return engine.start();
    engine.pause();
    return false;
  });

  ipcMain.handle("settings:set-shortcut", (_e, accelerator) => registerGlobalShortcut(accelerator));

  // Printers
  ipcMain.handle("printers:list", async () => {
    if (!licenseManager.state.unlocked) return [];
    return syncPrintersToServer();
  });

  // Clipboard CRUD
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
              if (item) mainWindow?.webContents.send("clipboard:captured", item);
            }
            fs.unlinkSync(tmpFile);
          }
        } catch {}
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
      filters: [{ name: "Images", extensions: ["png", "jpg", "jpeg", "webp", "gif", "bmp"] }],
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

  ipcMain.handle("clipboard:toggle-pin", (_e, id) => (licenseManager.state.unlocked ? db.togglePin(id) : null));
  ipcMain.handle("clipboard:delete-item", (_e, id) => (licenseManager.state.unlocked ? db.deleteItem(id) : false));
  ipcMain.handle("clipboard:clear-history", (_e, keepPinned = true) =>
    licenseManager.state.unlocked ? db.clearHistory({ keepPinned }) : 0,
  );
  ipcMain.handle("clipboard:stats", () => (licenseManager.state.unlocked ? db.getStorageStats() : null));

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
      const icon = fs.existsSync(iconPath) ? nativeImage.createFromPath(iconPath) : nativeImage.createEmpty();
      event.sender.startDrag({ file: item.filePath, icon });
    }
  });

  ipcMain.handle("shell:open-external", async (_e, url) => {
    try {
      const u = new URL(url);
      if (u.protocol === "http:" || u.protocol === "https:") {
        await shell.openExternal(url);
        return true;
      }
    } catch {}
    return false;
  });

  // App Updates
  ipcMain.handle("updater:check", () => {
    const serverUrl = db.getSetting("serverUrl", "https://os-main-blush.vercel.app");
    return updater.checkForUpdates(serverUrl);
  });
  ipcMain.handle("updater:download", () => updater.downloadUpdate());
  ipcMain.handle("updater:recovery-state", () => updater.checkRecoveryState());
  ipcMain.handle("updater:clear-recovery", () => {
    updater.clearRecoveryMarker();
    return true;
  });
  ipcMain.handle("updater:install-and-restart", async () => {
    if (!updater.downloadedInstallerPath || !fs.existsSync(updater.downloadedInstallerPath)) {
      return { ok: false, error: "Verified installer not found." };
    }
    updater.writeRecoveryMarker(updater.downloadedInstallerPath);
    const err = await shell.openPath(updater.downloadedInstallerPath);
    if (err) return { ok: false, error: err };
    setTimeout(() => app.quit(), 400);
    return { ok: true };
  });
}

async function runScheduledUpdateCheck() {
  if (!db?.getSetting("autoCheckUpdates", true)) return;
  const serverUrl = db.getSetting("serverUrl", "https://os-main-blush.vercel.app");
  const res = await updater.checkForUpdates(serverUrl);
  if (res?.ok && res.updateAvailable) {
    mainWindow?.webContents.send("updater:available", res);
  }
}

const singleLock = app.requestSingleInstanceLock();
if (!singleLock) {
  app.quit();
} else {
  app.on("second-instance", () => {
    if (mainWindow) {
      if (!mainWindow.isVisible()) mainWindow.show();
      setWindowExpanded(true, false);
      mainWindow.focus();
      mainWindow.webContents.send("window:expanded-sync", true);
    }
  });

  app.whenReady().then(async () => {
    const baseDir = path.join(app.getPath("appData"), "PrintHubCompanion");
    db = new ClipboardDatabase(baseDir);
    await db.init();

    printerEngine = new PrinterEngine();

    engine = new ClipboardEngine({
      db,
      clipboard,
      nativeImage,
      watcherExePath: getWatcherExePath(),
      onItemCaptured: (item) => mainWindow?.webContents.send("clipboard:captured", item),
      onSensitiveSkipped: (sourceApp) => mainWindow?.webContents.send("clipboard:sensitive-skipped", sourceApp),
    });

    licenseManager = new LicenseManager({
      baseDir,
      db,
      safeStorage,
      appVersion: app.getVersion(),
      onStateChange: (state) => {
        engine.setAuthorized(state.unlocked);
        if (state.unlocked && db.getSetting("consentGranted", false) && db.getSetting("monitoringEnabled", true)) {
          engine.start();
        }
        if (state.unlocked) {
          void syncPrintersToServer();
        }
        mainWindow?.webContents.send("license:changed", state);
      },
    });

    updater = new AppUpdater({
      currentVersion: app.getVersion(),
      tempDir: os.tmpdir(),
      stateDir: baseDir,
      onProgress: (progress) => mainWindow?.webContents.send("updater:progress", progress),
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

    setTimeout(() => void runScheduledUpdateCheck(), 10_000);
    updateCheckTimer = setInterval(() => void runScheduledUpdateCheck(), 4 * 60 * 60 * 1000);
    printerSyncTimer = setInterval(() => {
      if (licenseManager?.state?.unlocked) void syncPrintersToServer();
    }, 60 * 1000);
  });

  app.on("will-quit", () => {
    if (updateCheckTimer) clearInterval(updateCheckTimer);
    if (printerSyncTimer) clearInterval(printerSyncTimer);
    globalShortcut.unregisterAll();
    engine?.stopWatcher();
    healthServer?.close();
  });
}
