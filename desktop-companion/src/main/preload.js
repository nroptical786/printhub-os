const { contextBridge, ipcRenderer, webUtils } = require("electron");

contextBridge.exposeInMainWorld("companionAPI", {
  // Window controls
  setExpanded: (expanded) => ipcRenderer.invoke("window:set-expanded", expanded),
  setEdge: (edge) => ipcRenderer.invoke("window:set-edge", edge),
  minimize: () => ipcRenderer.invoke("window:minimize"),
  hide: () => ipcRenderer.invoke("window:hide"),
  setAlwaysOnTop: (pinned) => ipcRenderer.invoke("window:set-always-on-top", pinned),
  moveBy: (dx, dy) => ipcRenderer.invoke("window:move-by", dx, dy),
  onExpandedSync: (cb) => {
    const handler = (_e, expanded) => cb(expanded);
    ipcRenderer.on("window:expanded-sync", handler);
    return () => ipcRenderer.removeListener("window:expanded-sync", handler);
  },
  onEdgeSync: (cb) => {
    const handler = (_e, edge) => cb(edge);
    ipcRenderer.on("settings:edge-sync", handler);
    return () => ipcRenderer.removeListener("settings:edge-sync", handler);
  },

  // Auth, Licensing & Devices
  getLicenseState: () => ipcRenderer.invoke("license:get-state"),
  login: (payload) => ipcRenderer.invoke("license:login", payload),
  verifyNow: () => ipcRenderer.invoke("license:verify-now"),
  signOut: () => ipcRenderer.invoke("license:sign-out"),
  getDeviceInfo: () => ipcRenderer.invoke("license:device-info"),
  listDevices: () => ipcRenderer.invoke("license:devices"),
  revokeDevice: (deviceId) => ipcRenderer.invoke("license:revoke-device", deviceId),
  renameDevice: (deviceId, name) => ipcRenderer.invoke("license:rename-device", deviceId, name),
  onLicenseChanged: (cb) => {
    const handler = (_e, state) => cb(state);
    ipcRenderer.on("license:changed", handler);
    return () => ipcRenderer.removeListener("license:changed", handler);
  },

  // Consent, Monitoring & Settings
  getSettings: () => ipcRenderer.invoke("settings:get"),
  updatePref: (key, value) => ipcRenderer.invoke("settings:update-pref", key, value),
  setStartup: (enabled) => ipcRenderer.invoke("settings:set-startup", enabled),
  grantConsent: (granted) => ipcRenderer.invoke("settings:grant-consent", granted),
  toggleMonitoring: (enabled) => ipcRenderer.invoke("clipboard:toggle-monitoring", enabled),
  setShortcut: (accelerator) => ipcRenderer.invoke("settings:set-shortcut", accelerator),
  onSystemThemeChanged: (cb) => {
    const handler = (_e, isDark) => cb(isDark);
    ipcRenderer.on("theme:system-changed", handler);
    return () => ipcRenderer.removeListener("theme:system-changed", handler);
  },

  // Clipboard Items (Copy, Images, Files, Pinned)
  listItems: (query) => ipcRenderer.invoke("clipboard:list", query),
  addManualText: (text, sourceApp) => ipcRenderer.invoke("clipboard:add-text", text, sourceApp),
  openNotepad: () => ipcRenderer.invoke("clipboard:open-notepad"),
  pickImages: () => ipcRenderer.invoke("clipboard:pick-images"),
  pickFiles: () => ipcRenderer.invoke("clipboard:pick-files"),
  importPaths: (paths) => ipcRenderer.invoke("clipboard:import-paths", paths),
  openItem: (id) => ipcRenderer.invoke("clipboard:open-item", id),
  copyItem: (id) => ipcRenderer.invoke("clipboard:copy-item", id),
  copyMultipleText: (ids) => ipcRenderer.invoke("clipboard:copy-multiple", ids),
  togglePin: (id) => ipcRenderer.invoke("clipboard:toggle-pin", id),
  deleteItem: (id) => ipcRenderer.invoke("clipboard:delete-item", id),
  clearHistory: (keepPinned) => ipcRenderer.invoke("clipboard:clear-history", keepPinned),
  startDragImage: (id) => ipcRenderer.send("clipboard:start-drag-image", id),
  getFilePathFromDrop: (file) => (webUtils?.getPathForFile ? webUtils.getPathForFile(file) : file?.path || ""),
  getStorageStats: () => ipcRenderer.invoke("clipboard:stats"),
  exportBackup: () => ipcRenderer.invoke("clipboard:export"),

  // External & Updates
  openExternal: (url) => ipcRenderer.invoke("shell:open-external", url),
  checkForUpdates: () => ipcRenderer.invoke("updater:check"),
  downloadUpdate: () => ipcRenderer.invoke("updater:download"),
  installAndRestart: () => ipcRenderer.invoke("updater:install-and-restart"),
  onUpdateProgress: (cb) => {
    const handler = (_e, prog) => cb(prog);
    ipcRenderer.on("updater:progress", handler);
    return () => ipcRenderer.removeListener("updater:progress", handler);
  },

  onItemCaptured: (cb) => {
    const handler = (_e, item) => cb(item);
    ipcRenderer.on("clipboard:captured", handler);
    return () => ipcRenderer.removeListener("clipboard:captured", handler);
  },
  onSensitiveSkipped: (cb) => {
    const handler = (_e, sourceApp) => cb(sourceApp);
    ipcRenderer.on("clipboard:sensitive-skipped", handler);
    return () => ipcRenderer.removeListener("clipboard:sensitive-skipped", handler);
  },
});
