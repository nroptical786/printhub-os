const api = window.companionAPI;

const SECTION_TITLES = {
  copy: "Saved Text",
  images: "Images / Files",
  pinned: "Pinned",
  settings: "Settings",
};

let state = {
  expanded: false,
  section: "copy",
  lastContentSection: "copy",
  search: "",
  searchOpen: false,
  license: null,
  settings: null,
  items: [],
  printers: [],
  previewItem: null,
  isAddingText: false,
  devices: null,
  updateInfo: null,
  updateRecovery: null,
  updateDownloading: false,
  updateReady: false,
  updateProgress: 0,
  updateError: null,
  confirmClear: false,
  wheelOffset: 0,
};

const rootEl = document.getElementById("companion-root");
const deviceShell = document.getElementById("device-shell");
const edgeHandle = document.getElementById("edge-handle");
const bezelGrip = document.getElementById("bezel-grip");
const resizeGrip = document.getElementById("resize-grip");
const deviceScreen = document.getElementById("device-screen");
const screenTitle = document.getElementById("screen-title");
const statusDot = document.getElementById("status-dot");
const btnSizeMinus = document.getElementById("btn-size-minus");
const btnSizePlus = document.getElementById("btn-size-plus");
const btnSearchToggle = document.getElementById("btn-search-toggle");
const btnAddItem = document.getElementById("btn-add-item");
const btnCloseSettings = document.getElementById("btn-close-settings");
const searchRow = document.getElementById("search-row");
const searchInput = document.getElementById("search-input");
const toastBanner = document.getElementById("toast-banner");
const dropOverlay = document.getElementById("drop-overlay");

const authView = document.getElementById("auth-view");
const consentView = document.getElementById("consent-view");
const contentView = document.getElementById("content-view");
const addTextView = document.getElementById("add-text-view");
const previewView = document.getElementById("preview-view");
const settingsView = document.getElementById("settings-view");

const itemsList = document.getElementById("items-list");
const settingsScroll = document.getElementById("settings-scroll");
const scrollIndUp = document.getElementById("scroll-ind-up");
const scrollIndDown = document.getElementById("scroll-ind-down");
const wheelUpBtn = document.getElementById("wheel-up");
const wheelDownBtn = document.getElementById("wheel-down");
const rubberWheel = document.getElementById("rubber-wheel");
const wheelGrooves = document.getElementById("wheel-grooves");

const loginForm = document.getElementById("login-form");
const lockedActions = document.getElementById("locked-actions");
const gateTitle = document.getElementById("gate-title");
const gateReason = document.getElementById("gate-reason");
const loginError = document.getElementById("login-error");

function showToast(msg) {
  toastBanner.textContent = msg;
  toastBanner.classList.remove("hidden");
  clearTimeout(showToast._timer);
  showToast._timer = setTimeout(() => toastBanner.classList.add("hidden"), 2200);
}

function formatBytes(bytes) {
  if (!bytes || bytes < 1024) return `${bytes || 0} B`;
  if (bytes < 1024 * 1024) return `${Math.round(bytes / 1024)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

function formatTime(iso) {
  try {
    return new Date(iso).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
  } catch {
    return "";
  }
}

function isHorizontalMode() {
  const edge = state.settings?.dockEdge || "left";
  return (edge === "top" || edge === "bottom") && state.section !== "settings";
}

function applyThemeAndEdge() {
  const edge = state.settings?.dockEdge || "left";
  const orient = edge === "top" || edge === "bottom" ? "orient-horizontal" : "orient-vertical";
  const theme = state.settings?.theme || "system";
  const systemDark = state.settings?.systemDark ?? true;
  const isDark = theme === "dark" || (theme === "system" && systemDark);
  const reduced = Boolean(state.settings?.reducedMotion);
  const inSettings = state.section === "settings";

  document.body.className = `edge-${edge} ${orient} ${isDark ? "theme-dark" : "theme-light"} ${reduced ? "reduced-motion" : ""} ${inSettings ? "settings-open" : ""}`;

  const sz = state.settings?.deviceSize;
  if (sz && sz.width && sz.height) {
    document.documentElement.style.setProperty("--dev-w", `${sz.width}px`);
    document.documentElement.style.setProperty("--dev-h", `${sz.height}px`);
  }
}

async function setExpanded(expanded, immediate = false) {
  state.expanded = Boolean(expanded);
  const reduced = Boolean(state.settings?.reducedMotion) || immediate;
  const settingsMode = state.section === "settings";

  if (state.expanded) {
    const res = await api.setExpanded(true, settingsMode);
    if (res?.settings) state.settings = res.settings;
    if (!reduced) {
      rootEl.classList.add("sliding-in");
      rootEl.classList.remove("collapsed");
      requestAnimationFrame(() => {
        requestAnimationFrame(() => {
          rootEl.classList.remove("sliding-in");
        });
      });
    } else {
      rootEl.classList.remove("sliding-in", "collapsed");
    }
    renderDevice();
    if (state.section !== "settings") {
      await loadItems();
    }
  } else {
    // Animate back toward the exact pill position before shrinking bounds
    if (state.section === "settings") {
      state.section = state.lastContentSection || "copy";
    }
    if (!reduced) {
      rootEl.classList.add("sliding-in");
      setTimeout(async () => {
        rootEl.classList.add("collapsed");
        rootEl.classList.remove("sliding-in");
        const res = await api.setExpanded(false, false);
        if (res?.settings) state.settings = res.settings;
        applyThemeAndEdge();
      }, 220);
    } else {
      rootEl.classList.add("collapsed");
      rootEl.classList.remove("sliding-in");
      const res = await api.setExpanded(false, false);
      if (res?.settings) state.settings = res.settings;
      applyThemeAndEdge();
    }
  }
}

async function switchSection(nextSection) {
  const prevSection = state.section;
  if (nextSection !== "settings") {
    state.lastContentSection = nextSection;
  }
  state.section = nextSection;
  state.isAddingText = false;
  state.previewItem = null;
  state.confirmClear = false;

  if (prevSection !== nextSection && (prevSection === "settings" || nextSection === "settings")) {
    state.settings = await api.setSettingsMode(nextSection === "settings");
  }

  renderDevice();
  if (state.section !== "settings") {
    await loadItems();
  }
}

function renderDevice() {
  applyThemeAndEdge();

  const unlocked = Boolean(state.license?.unlocked);
  const monitoring = Boolean(state.settings?.monitoringEnabled);
  statusDot.className = "status-dot " + (!unlocked ? "locked" : monitoring ? "" : "paused");
  screenTitle.textContent = SECTION_TITLES[state.section] || "Saved Text";

  document.querySelectorAll(".phys-btn").forEach((btn) => {
    btn.classList.toggle("active", btn.dataset.section === state.section);
  });

  const inSettings = state.section === "settings";
  const showContentActions =
    unlocked &&
    state.settings?.consentGranted &&
    !inSettings &&
    !state.isAddingText &&
    !state.previewItem;

  btnAddItem.classList.toggle("hidden", !showContentActions);
  btnSearchToggle.classList.toggle("hidden", !showContentActions);
  btnSizeMinus.classList.toggle("hidden", inSettings);
  btnSizePlus.classList.toggle("hidden", inSettings);
  btnCloseSettings.classList.toggle("hidden", !inSettings);

  if (!showContentActions) {
    searchRow.classList.add("hidden");
  } else {
    searchRow.classList.toggle("hidden", !state.searchOpen);
  }

  authView.classList.add("hidden");
  consentView.classList.add("hidden");
  contentView.classList.add("hidden");
  addTextView.classList.add("hidden");
  previewView.classList.add("hidden");
  settingsView.classList.add("hidden");

  if (inSettings) {
    settingsView.classList.remove("hidden");
    void renderSettings();
    return;
  }

  if (!unlocked) {
    authView.classList.remove("hidden");
    if (state.license?.authenticated) {
      gateTitle.textContent = "Membership Locked";
      gateReason.textContent = state.license.reason || "Membership inactive or expired.";
      loginForm.classList.add("hidden");
      lockedActions.classList.remove("hidden");
    } else {
      gateTitle.textContent = "Print Hub Login";
      gateReason.textContent = "Sign in to unlock your clipboard device.";
      loginForm.classList.remove("hidden");
      lockedActions.classList.add("hidden");
    }
    return;
  }

  if (!state.settings?.consentGranted) {
    consentView.classList.remove("hidden");
    return;
  }

  if (state.isAddingText) {
    addTextView.classList.remove("hidden");
    return;
  }

  if (state.previewItem) {
    previewView.classList.remove("hidden");
    renderPreview();
    return;
  }

  contentView.classList.remove("hidden");
  renderItems();
}

async function loadItems() {
  if (!state.license?.unlocked || !state.settings?.consentGranted) return;
  if (state.section === "settings") return;
  state.items = await api.listItems({
    category: state.section,
    search: state.search,
    sort: "newest",
    limit: 150,
  });
  renderItems();
  updateScrollIndicators();
}

function createQuickActions(item) {
  const wrap = document.createElement("div");
  wrap.className = "card-hover-actions";

  const copyBtn = document.createElement("button");
  copyBtn.className = "mini-act-btn";
  copyBtn.title = "Copy";
  copyBtn.textContent = "⧉";
  copyBtn.addEventListener("click", async (e) => {
    e.stopPropagation();
    const ok = await api.copyItem(item.id);
    if (ok) showToast("Copied");
  });

  const pinBtn = document.createElement("button");
  pinBtn.className = `mini-act-btn ${item.isPinned ? "pinned" : ""}`;
  pinBtn.title = item.isPinned ? "Unpin" : "Pin";
  pinBtn.textContent = "★";
  pinBtn.addEventListener("click", async (e) => {
    e.stopPropagation();
    await api.togglePin(item.id);
    await loadItems();
  });

  const delBtn = document.createElement("button");
  delBtn.className = "mini-act-btn del";
  delBtn.title = "Delete";
  delBtn.textContent = "✕";
  delBtn.addEventListener("click", async (e) => {
    e.stopPropagation();
    await api.deleteItem(item.id);
    await loadItems();
  });

  wrap.append(copyBtn, pinBtn, delBtn);
  return wrap;
}

function resolveImgUrl(p) {
  if (!p) return "";
  if (p.startsWith("data:") || p.startsWith("http:") || p.startsWith("https:")) return p;
  return `file:///${p.replace(/\\/g, "/")}`;
}

function renderItems() {
  itemsList.innerHTML = "";
  if (state.items.length === 0) {
    const empty = document.createElement("div");
    empty.className = "empty-state";
    const msg = document.createElement("p");
    msg.className = "empty-text";

    if (state.section === "copy") {
      msg.textContent = "No text yet. Copy text or add it manually.";
      const btn = document.createElement("button");
      btn.className = "btn-solid-sm";
      btn.textContent = "+ Add Text";
      btn.addEventListener("click", openManualTextEditor);
      empty.append(msg, btn);
    } else if (state.section === "images") {
      msg.textContent = "No images or files yet. Copy, drag here, or add below.";
      const row = document.createElement("div");
      row.className = "editor-actions";
      const imgBtn = document.createElement("button");
      imgBtn.className = "btn-solid-sm";
      imgBtn.textContent = "+ Image";
      imgBtn.addEventListener("click", handlePickImages);
      const fileBtn = document.createElement("button");
      fileBtn.className = "btn-outline-sm";
      fileBtn.textContent = "+ File";
      fileBtn.addEventListener("click", handlePickFiles);
      row.append(imgBtn, fileBtn);
      empty.append(msg, row);
    } else {
      msg.textContent = "No pinned items yet. Pin something to keep it here.";
      const btn = document.createElement("button");
      btn.className = "btn-solid-sm";
      btn.textContent = "+ Add Text";
      btn.addEventListener("click", openManualTextEditor);
      empty.append(msg, btn);
    }

    itemsList.appendChild(empty);
    updateScrollIndicators();
    return;
  }

  for (const item of state.items) {
    const card = document.createElement("div");
    card.className = "item-card";
    card.draggable = true;

    card.addEventListener("dragstart", (e) => {
      if (item.type === "text" && item.content) {
        e.dataTransfer.setData("text/plain", item.content);
        e.dataTransfer.effectAllowed = "copy";
      } else if (item.type === "image" || item.type === "file") {
        e.preventDefault();
        api.startDragImage(item.id);
      }
    });

    card.addEventListener("click", () => {
      state.previewItem = item;
      renderDevice();
    });

    if (item.type === "image") {
      card.classList.add("image-card");
      const img = document.createElement("img");
      img.loading = "lazy";
      img.src = resolveImgUrl(item.thumbnailPath || item.imagePath || "");
      img.alt = item.preview || "Saved image";
      card.appendChild(img);
    } else if (item.type === "file") {
      card.classList.add("file-card");
      const badge = document.createElement("div");
      badge.className = "file-badge";
      badge.textContent = (item.mimeType || "FILE").slice(0, 4);

      const info = document.createElement("div");
      info.className = "file-info";
      const name = document.createElement("div");
      name.className = "file-name";
      name.textContent = item.fileName || "File";
      const sz = document.createElement("div");
      sz.className = "file-size";
      sz.textContent = `${formatBytes(item.byteSize)} · ${formatTime(item.createdAt)}`;
      info.append(name, sz);
      card.append(badge, info);
    } else {
      card.classList.add("text-card");
      const lines = (item.content || "").split(/\r?\n/);
      const titleLine = lines[0] || "";
      const restText = lines.slice(1).join(" ").trim();
      if (lines.length > 1 && restText) {
        const titleEl = document.createElement("div");
        titleEl.className = "text-card-title";
        titleEl.textContent = titleLine;
        const snippet = document.createElement("div");
        snippet.className = "text-card-snippet";
        snippet.textContent = restText;
        card.append(titleEl, snippet);
      } else {
        const snippet = document.createElement("div");
        snippet.className = "text-card-snippet";
        snippet.textContent = item.content || "";
        card.appendChild(snippet);
      }
    }

    card.appendChild(createQuickActions(item));
    itemsList.appendChild(card);
  }
  updateScrollIndicators();
}

function renderPreview() {
  const item = state.previewItem;
  if (!item) return;

  document.getElementById("preview-meta").textContent =
    item.type === "file" ? item.fileName || "File" : item.sourceApp || "Preview";

  const body = document.getElementById("preview-body");
  body.innerHTML = "";

  if (item.type === "image" && item.imagePath) {
    const img = document.createElement("img");
    img.className = "preview-img-full";
    img.src = resolveImgUrl(item.imagePath);
    body.appendChild(img);
    const info = document.createElement("div");
    info.className = "set-val";
    info.style.marginTop = "5px";
    info.textContent = `${item.width || "?"}×${item.height || "?"} · ${formatBytes(item.byteSize)}`;
    body.appendChild(info);
  } else if (item.type === "file") {
    const info = document.createElement("div");
    info.className = "preview-text-full";
    info.textContent = `File: ${item.fileName}\nType: ${item.mimeType || "FILE"}\nSize: ${formatBytes(item.byteSize)}${item.content ? `\n\n${item.content}` : ""}`;
    body.appendChild(info);
  } else {
    const txt = document.createElement("div");
    txt.className = "preview-text-full";
    txt.textContent = item.content || "";
    body.appendChild(txt);
  }

  const actions = document.getElementById("preview-actions");
  actions.innerHTML = "";

  const copyBtn = document.createElement("button");
  copyBtn.className = "btn-solid-sm";
  copyBtn.textContent = "Copy";
  copyBtn.addEventListener("click", async () => {
    if (await api.copyItem(item.id)) showToast("Copied");
  });

  const pinBtn = document.createElement("button");
  pinBtn.className = "btn-outline-sm";
  pinBtn.textContent = item.isPinned ? "Unpin" : "Pin";
  pinBtn.addEventListener("click", async () => {
    const updated = await api.togglePin(item.id);
    if (updated) {
      state.previewItem = updated;
      renderPreview();
      await loadItems();
    }
  });

  if (item.type === "file" || item.type === "image") {
    const openBtn = document.createElement("button");
    openBtn.className = "btn-outline-sm";
    openBtn.textContent = "Open";
    openBtn.addEventListener("click", () => void api.openItem(item.id));
    actions.appendChild(openBtn);
  }

  const delBtn = document.createElement("button");
  delBtn.className = "btn-outline-sm";
  delBtn.textContent = "Del";
  delBtn.addEventListener("click", async () => {
    await api.deleteItem(item.id);
    state.previewItem = null;
    await loadItems();
    renderDevice();
  });

  actions.append(copyBtn, pinBtn, delBtn);
}

async function renderSettings() {
  const s = (state.settings = await api.getSettings());
  const lic = (state.license = await api.getLicenseState());
  const stats = lic?.unlocked ? await api.getStorageStats() : null;
  const devInfo = await api.getDeviceInfo();
  if (!state.updateRecovery) {
    state.updateRecovery = await api.getUpdateRecoveryState();
  }
  if (lic?.unlocked && (!Array.isArray(state.printers) || state.printers.length === 0)) {
    const detected = await api.listPrinters();
    state.printers = Array.isArray(detected) ? detected : detected?.printers || [];
  }

  settingsScroll.innerHTML = "";

  if (s.platform === "darwin" && !s.macAccessibilityGranted) {
    const permCard = document.createElement("div");
    permCard.className = "set-card span-2";
    permCard.innerHTML = `
      <div class="set-title">macOS Permission</div>
      <div class="error-msg">Grant Accessibility permission in System Settings → Privacy & Security → Accessibility for full desktop integration.</div>
    `;
    settingsScroll.appendChild(permCard);
  }

  // 1. Account & Membership
  const accCard = document.createElement("div");
  accCard.className = "set-card";
  accCard.innerHTML = `
    <div class="set-title">Account</div>
    <div class="set-val">${lic?.authenticated ? lic.user?.email || "Signed In" : "Not signed in"}</div>
    <div class="set-val">Status: ${lic?.unlocked ? "Authorized" : lic?.reason || "Locked"}</div>
  `;
  const accBtn = document.createElement("button");
  accBtn.className = lic?.authenticated ? "btn-outline-sm" : "btn-solid-sm";
  accBtn.textContent = lic?.authenticated ? "Sign Out" : "Sign In";
  accBtn.addEventListener("click", async () => {
    if (lic?.authenticated) {
      state.license = await api.signOut();
      renderDevice();
    } else {
      await switchSection("copy");
    }
  });
  accCard.appendChild(accBtn);
  settingsScroll.appendChild(accCard);

  const memCard = document.createElement("div");
  memCard.className = "set-card";
  const mStatus = lic?.membership?.status || "unknown";
  const mPlan = lic?.membership?.planTier || "Print Hub";
  memCard.innerHTML = `
    <div class="set-title">Membership</div>
    <div class="set-val">Plan: ${mPlan} (${mStatus})</div>
  `;
  const memRow = document.createElement("div");
  memRow.className = "editor-actions";
  const verifyBtn = document.createElement("button");
  verifyBtn.className = "btn-outline-sm";
  verifyBtn.textContent = "Verify";
  verifyBtn.addEventListener("click", async () => {
    state.license = await api.verifyNow();
    showToast(state.license.unlocked ? "Membership verified" : state.license.reason);
    void renderSettings();
  });
  const renewBtn = document.createElement("button");
  renewBtn.className = "btn-solid-sm";
  renewBtn.textContent = "Manage";
  renewBtn.addEventListener("click", () => {
    void api.openExternal(`${s.serverUrl || "https://os-main-blush.vercel.app"}/operator/clipboard`);
  });
  memRow.append(verifyBtn, renewBtn);
  memCard.appendChild(memRow);
  settingsScroll.appendChild(memCard);

  // 2. Docking Edge & Orientation
  const orientLabel = s.orientation || (s.dockEdge === "top" || s.dockEdge === "bottom" ? "horizontal" : "vertical");
  const posCard = document.createElement("div");
  posCard.className = "set-card";
  posCard.innerHTML = `
    <div class="set-title">Docking Edge (${orientLabel})</div>
    <div class="set-val">Auto-switches vertical & horizontal</div>
  `;
  const edgeGroup = document.createElement("div");
  edgeGroup.className = "pill-group cols-4";
  for (const edge of ["left", "right", "top", "bottom"]) {
    const b = document.createElement("button");
    b.className = `pill-opt ${s.dockEdge === edge ? "active" : ""}`;
    b.textContent = edge[0].toUpperCase() + edge.slice(1);
    b.addEventListener("click", async () => {
      state.settings = await api.setEdge(edge);
      applyThemeAndEdge();
      void renderSettings();
    });
    edgeGroup.appendChild(b);
  }
  posCard.appendChild(edgeGroup);
  settingsScroll.appendChild(posCard);

  // 3. Appearance & Theme
  const themeCard = document.createElement("div");
  themeCard.className = "set-card";
  themeCard.innerHTML = `<div class="set-title">Appearance & Theme</div>`;
  const themeGroup = document.createElement("div");
  themeGroup.className = "pill-group cols-3";
  for (const t of ["system", "dark", "light"]) {
    const b = document.createElement("button");
    b.className = `pill-opt ${s.theme === t ? "active" : ""}`;
    b.textContent = t === "system" ? "Auto" : t[0].toUpperCase() + t.slice(1);
    b.addEventListener("click", async () => {
      state.settings = await api.updatePref("theme", t);
      applyThemeAndEdge();
      void renderSettings();
    });
    themeGroup.appendChild(b);
  }
  themeCard.appendChild(themeGroup);
  const motionBtn = document.createElement("button");
  motionBtn.className = `pill-opt ${s.reducedMotion ? "active" : ""}`;
  motionBtn.textContent = s.reducedMotion ? "Reduced Motion: On" : "Animations: Smooth";
  motionBtn.addEventListener("click", async () => {
    state.settings = await api.updatePref("reducedMotion", !s.reducedMotion);
    applyThemeAndEdge();
    void renderSettings();
  });
  themeCard.appendChild(motionBtn);
  settingsScroll.appendChild(themeCard);

  // 4. Size Presets & Custom Dimensions (Span 2)
  const sizeCard = document.createElement("div");
  sizeCard.className = "set-card span-2";
  sizeCard.innerHTML = `
    <div class="set-title">Size & Custom Resizing</div>
    <div class="set-val">Active (${orientLabel}): ${s.deviceSize?.width || 178} × ${s.deviceSize?.height || 344} px</div>
  `;
  const presetGroup = document.createElement("div");
  presetGroup.className = "pill-group cols-4";
  for (const p of [
    { id: "small", label: "Small" },
    { id: "medium", label: "Medium" },
    { id: "large", label: "Large" },
    { id: "custom", label: "Custom" },
  ]) {
    const b = document.createElement("button");
    b.className = `pill-opt ${s.sizePreset === p.id ? "active" : ""}`;
    b.textContent = p.label;
    b.addEventListener("click", async () => {
      state.settings = await api.setSizePreset(p.id);
      applyThemeAndEdge();
      void renderSettings();
    });
    presetGroup.appendChild(b);
  }
  sizeCard.appendChild(presetGroup);

  const dimRow = document.createElement("div");
  dimRow.className = "editor-actions";
  const wInput = document.createElement("input");
  wInput.className = "dim-input";
  wInput.type = "number";
  wInput.value = s.deviceSize?.width || 172;
  wInput.title = "Custom Width (px)";
  const hInput = document.createElement("input");
  hInput.className = "dim-input";
  hInput.type = "number";
  hInput.value = s.deviceSize?.height || 326;
  hInput.title = "Custom Height (px)";
  const applyDimBtn = document.createElement("button");
  applyDimBtn.className = "btn-solid-sm";
  applyDimBtn.textContent = "Save Size";
  applyDimBtn.addEventListener("click", async () => {
    state.settings = await api.resizeCustom({ width: wInput.value, height: hInput.value });
    applyThemeAndEdge();
    showToast("Custom size saved");
    void renderSettings();
  });
  const resetDimBtn = document.createElement("button");
  resetDimBtn.className = "btn-outline-sm";
  resetDimBtn.textContent = "Default";
  resetDimBtn.addEventListener("click", async () => {
    state.settings = await api.setSizePreset("medium");
    applyThemeAndEdge();
    showToast("Restored Medium default");
    void renderSettings();
  });
  dimRow.append(wInput, hInput, applyDimBtn, resetDimBtn);
  sizeCard.appendChild(dimRow);
  settingsScroll.appendChild(sizeCard);

  // 5. Windows Printer Detection (Span 2)
  const prtCard = document.createElement("div");
  prtCard.className = "set-card span-2";
  prtCard.innerHTML = `<div class="set-title">Detected Windows Printers (${state.printers.length})</div>`;
  if (state.printers.length === 0) {
    prtCard.innerHTML += `<div class="set-val">${lic?.unlocked ? "No printers detected yet." : "Sign in to sync printers."}</div>`;
  } else {
    for (const p of state.printers.slice(0, 6)) {
      const row = document.createElement("div");
      row.className = "set-row";
      row.innerHTML = `<span class="set-val"><strong>${p.name}</strong>${p.isDefault ? " (Default)" : ""} · ${p.supportsColor ? "Color" : "B&W"}</span><span class="set-val" style="color:${p.connected ? "var(--success)" : "var(--danger)"}">${p.connected ? "Connected" : "Offline"}</span>`;
      prtCard.appendChild(row);
    }
  }
  const prtActions = document.createElement("div");
  prtActions.className = "editor-actions";
  const refPrtBtn = document.createElement("button");
  refPrtBtn.className = "btn-outline-sm";
  refPrtBtn.textContent = "Refresh Printers";
  refPrtBtn.addEventListener("click", async () => {
    const detected = await api.listPrinters();
    state.printers = Array.isArray(detected) ? detected : detected?.printers || [];
    showToast(`Detected ${state.printers.length} printer(s)`);
    void renderSettings();
  });
  const webPrtBtn = document.createElement("button");
  webPrtBtn.className = "btn-solid-sm";
  webPrtBtn.textContent = "Configure on Print Hub";
  webPrtBtn.addEventListener("click", () => {
    void api.openExternal(`${s.serverUrl || "https://os-main-blush.vercel.app"}/operator/printers`);
  });
  prtActions.append(refPrtBtn, webPrtBtn);
  prtCard.appendChild(prtActions);
  settingsScroll.appendChild(prtCard);

  // 6. Monitoring, Startup & Shortcuts
  const monCard = document.createElement("div");
  monCard.className = "set-card";
  monCard.innerHTML = `
    <div class="set-title">Monitoring & System</div>
    <div class="set-val">${s.monitoringEnabled ? "Capture Active (Local only)" : "Capture Paused"}</div>
  `;
  const monBtn = document.createElement("button");
  monBtn.className = s.monitoringEnabled ? "btn-outline-sm" : "btn-solid-sm";
  monBtn.textContent = s.monitoringEnabled ? "Pause Capture" : "Resume Capture";
  monBtn.addEventListener("click", async () => {
    const next = await api.toggleMonitoring(!s.monitoringEnabled);
    state.settings.monitoringEnabled = next;
    renderDevice();
  });
  monCard.appendChild(monBtn);

  const sysGroup = document.createElement("div");
  sysGroup.className = "pill-group";
  const startupBtn = document.createElement("button");
  startupBtn.className = `pill-opt ${s.launchOnStartup ? "active" : ""}`;
  startupBtn.textContent = s.launchOnStartup ? "Startup: On" : "Startup: Off";
  startupBtn.addEventListener("click", async () => {
    state.settings = await api.setStartup(!s.launchOnStartup);
    void renderSettings();
  });

  const aotBtn = document.createElement("button");
  aotBtn.className = `pill-opt ${s.alwaysOnTop ? "active" : ""}`;
  aotBtn.textContent = s.alwaysOnTop ? "On Top: Yes" : "On Top: No";
  aotBtn.addEventListener("click", async () => {
    state.settings.alwaysOnTop = await api.setAlwaysOnTop(!s.alwaysOnTop);
    void renderSettings();
  });
  sysGroup.append(startupBtn, aotBtn);
  monCard.appendChild(sysGroup);

  const scGroup = document.createElement("div");
  scGroup.className = "pill-group";
  for (const sc of [
    { acc: "CommandOrControl+Shift+V", label: "Ctrl+Shift+V" },
    { acc: "CommandOrControl+Alt+V", label: "Ctrl+Alt+V" },
  ]) {
    const b = document.createElement("button");
    b.className = `pill-opt ${s.globalShortcut === sc.acc ? "active" : ""}`;
    b.textContent = sc.label;
    b.addEventListener("click", async () => {
      const ok = await api.setShortcut(sc.acc);
      if (ok) {
        state.settings.globalShortcut = sc.acc;
        showToast(`Shortcut: ${sc.label}`);
        void renderSettings();
      }
    });
    scGroup.appendChild(b);
  }
  monCard.appendChild(scGroup);
  settingsScroll.appendChild(monCard);

  // 7. Device Management & Rename
  const devCard = document.createElement("div");
  devCard.className = "set-card";
  devCard.innerHTML = `
    <div class="set-title">Device</div>
    <div class="set-val">${devInfo?.osPlatform || "Desktop"}</div>
  `;
  const renameRow = document.createElement("div");
  renameRow.className = "editor-actions";
  const renameInput = document.createElement("input");
  renameInput.type = "text";
  renameInput.className = "dim-input";
  renameInput.value = devInfo?.deviceName || "Desktop PC";
  const renameBtn = document.createElement("button");
  renameBtn.className = "btn-outline-sm";
  renameBtn.style.flex = "0 0 44px";
  renameBtn.textContent = "Save";
  renameBtn.addEventListener("click", async () => {
    const res = await api.renameDevice(devInfo.deviceId, renameInput.value);
    showToast(res?.ok ? "Device renamed" : res?.error || "Rename failed");
    void renderSettings();
  });
  renameRow.append(renameInput, renameBtn);
  devCard.appendChild(renameRow);

  if (lic?.authenticated) {
    const loadDevBtn = document.createElement("button");
    loadDevBtn.className = "btn-outline-sm";
    loadDevBtn.textContent = state.devices ? "Refresh Devices" : "View Devices";
    loadDevBtn.addEventListener("click", async () => {
      const res = await api.listDevices();
      state.devices = res.devices || [];
      void renderSettings();
    });
    devCard.appendChild(loadDevBtn);
    if (Array.isArray(state.devices)) {
      for (const d of state.devices.slice(0, 4)) {
        const dRow = document.createElement("div");
        dRow.className = "set-row";
        dRow.innerHTML = `<span class="set-val">${d.deviceName || d.deviceId.slice(0, 8)}</span>`;
        if (d.status !== "revoked" && !d.revokedAt) {
          const revBtn = document.createElement("button");
          revBtn.className = "mini-act-btn del";
          revBtn.textContent = "✕";
          revBtn.title = "Revoke device";
          revBtn.addEventListener("click", async () => {
            await api.revokeDevice(d.deviceId);
            const res = await api.listDevices();
            state.devices = res.devices || [];
            void renderSettings();
          });
          dRow.appendChild(revBtn);
        }
        devCard.appendChild(dRow);
      }
    }
  }
  settingsScroll.appendChild(devCard);

  // 8. Storage
  const stCard = document.createElement("div");
  stCard.className = "set-card";
  stCard.innerHTML = `
    <div class="set-title">Storage</div>
    <div class="set-val">${stats ? `${stats.totalCount} items · ${formatBytes(stats.totalBytes)}` : "Sign in to view"}</div>
  `;
  if (stats) {
    const stRow = document.createElement("div");
    stRow.className = "editor-actions";
    const expBtn = document.createElement("button");
    expBtn.className = "btn-outline-sm";
    expBtn.textContent = "Backup";
    expBtn.addEventListener("click", async () => {
      const res = await api.exportBackup();
      if (res?.ok) showToast("Backup saved");
    });

    const clrBtn = document.createElement("button");
    clrBtn.className = "btn-outline-sm";
    clrBtn.textContent = state.confirmClear ? "Confirm?" : "Clear";
    clrBtn.addEventListener("click", async () => {
      if (!state.confirmClear) {
        state.confirmClear = true;
        void renderSettings();
        return;
      }
      state.confirmClear = false;
      const n = await api.clearHistory(true);
      showToast(`Cleared ${n} items`);
      void renderSettings();
    });
    stRow.append(expBtn, clrBtn);
    stCard.appendChild(stRow);
  }
  settingsScroll.appendChild(stCard);

  // 9. App Updates & Recovery
  const upCard = document.createElement("div");
  upCard.className = "set-card";
  upCard.innerHTML = `
    <div class="set-title">App Updates</div>
    <div class="set-val">Installed: v${s.appVersion || "1.0.0"}</div>
  `;
  if (state.updateRecovery?.recovered) {
    upCard.innerHTML += `<div class="error-msg">Previous update to v${state.updateRecovery.failedTargetVersion} did not finish. Your data is intact.</div>`;
  }
  if (state.updateError) {
    upCard.innerHTML += `<div class="error-msg">${state.updateError}</div>`;
  } else if (state.updateInfo) {
    upCard.innerHTML += `<div class="set-val">${
      state.updateInfo.updateAvailable
        ? `Update v${state.updateInfo.latestVersion} ready to download`
        : "You are up to date"
    }</div>`;
  }
  if (state.updateDownloading) {
    upCard.innerHTML += `<div class="progress-track"><div class="progress-fill" style="width:${state.updateProgress}%"></div></div>`;
  }

  const autoUpBtn = document.createElement("button");
  autoUpBtn.className = `pill-opt ${s.autoCheckUpdates ? "active" : ""}`;
  autoUpBtn.textContent = s.autoCheckUpdates ? "Auto-Check: On" : "Auto-Check: Off";
  autoUpBtn.addEventListener("click", async () => {
    state.settings = await api.updatePref("autoCheckUpdates", !s.autoCheckUpdates);
    void renderSettings();
  });
  upCard.appendChild(autoUpBtn);

  const upBtn = document.createElement("button");
  upBtn.className = "btn-solid-sm";
  if (state.updateReady) {
    upBtn.textContent = "Install & Restart";
    upBtn.addEventListener("click", async () => {
      const res = await api.installAndRestart();
      if (!res?.ok) {
        state.updateError = res?.error || "Install failed";
        void renderSettings();
      }
    });
  } else if (state.updateInfo?.updateAvailable && !state.updateDownloading) {
    upBtn.textContent = "Download Update";
    upBtn.addEventListener("click", async () => {
      state.updateDownloading = true;
      state.updateError = null;
      state.updateProgress = 0;
      void renderSettings();
      const res = await api.downloadUpdate();
      state.updateDownloading = false;
      if (res?.ok) {
        state.updateReady = true;
        showToast("Update verified & ready");
      } else {
        state.updateError = res?.error || "Download failed";
      }
      void renderSettings();
    });
  } else {
    upBtn.textContent = state.updateDownloading ? `Downloading ${state.updateProgress}%` : "Check Updates";
    upBtn.disabled = state.updateDownloading;
    upBtn.addEventListener("click", async () => {
      state.updateError = null;
      const res = await api.checkForUpdates();
      if (res?.ok) {
        state.updateInfo = res;
      } else {
        state.updateError = res?.error || "Check failed";
      }
      void renderSettings();
    });
  }
  upCard.appendChild(upBtn);
  settingsScroll.appendChild(upCard);

  // 10. About
  const aboutCard = document.createElement("div");
  aboutCard.className = "set-card span-2";
  aboutCard.innerHTML = `
    <div class="set-title">About</div>
    <div style="display:flex;align-items:center;gap:8px;">
      <img src="../../assets/companion-logo.svg" alt="" style="width:24px;height:24px;border-radius:6px;" />
      <div class="set-val"><strong>Print Hub Floating Clipboard</strong> · v${s.appVersion || "1.0.0"} · ${s.platform === "darwin" ? "macOS" : "Windows x64"}</div>
    </div>
  `;
  settingsScroll.appendChild(aboutCard);

  updateScrollIndicators();
}

function openManualTextEditor() {
  state.isAddingText = true;
  document.getElementById("manual-text-input").value = "";
  renderDevice();
  document.getElementById("manual-text-input").focus();
}

async function handlePickImages() {
  const res = await api.pickImages();
  if (res?.ok) {
    showToast(`Added ${res.added.length} image(s)`);
    await loadItems();
  } else if (res?.errors?.length) {
    showToast(res.errors[0]);
  }
}

async function handlePickFiles() {
  const res = await api.pickFiles();
  if (res?.ok) {
    showToast(`Added ${res.added.length} item(s)`);
    await loadItems();
  } else if (res?.errors?.length) {
    showToast(res.errors[0]);
  }
}

// =========================================================
// ADAPTIVE RUBBER SCROLL WHEEL (VERTICAL OR HORIZONTAL)
// =========================================================
function getActiveScrollEl() {
  if (state.section === "settings") return settingsScroll;
  if (state.previewItem) return document.getElementById("preview-body");
  return itemsList;
}

function updateScrollIndicators() {
  const el = getActiveScrollEl();
  if (!el) return;
  const horiz = isHorizontalMode() && el === itemsList;
  const pos = horiz ? el.scrollLeft : el.scrollTop;
  const view = horiz ? el.clientWidth : el.clientHeight;
  const total = horiz ? el.scrollWidth : el.scrollHeight;
  const atStart = pos <= 2;
  const atEnd = pos + view >= total - 2;
  scrollIndUp.classList.toggle("disabled", atStart);
  scrollIndDown.classList.toggle("disabled", atEnd);
  wheelUpBtn.classList.toggle("disabled", atStart);
  wheelDownBtn.classList.toggle("disabled", atEnd);
}

function scrollByDelta(delta) {
  const el = getActiveScrollEl();
  if (!el) return;
  if (isHorizontalMode() && el === itemsList) {
    el.scrollLeft += delta;
  } else {
    el.scrollTop += delta;
  }
  state.wheelOffset = (state.wheelOffset + delta * 0.35) % 6;
  wheelGrooves.style.setProperty("--wheel-offset", `${state.wheelOffset}px`);
  updateScrollIndicators();
}

let wheelVelocity = 0;
let wheelRaf = null;
function startInertia() {
  if (wheelRaf) return;
  const step = () => {
    if (Math.abs(wheelVelocity) < 0.35) {
      wheelVelocity = 0;
      wheelRaf = null;
      return;
    }
    scrollByDelta(wheelVelocity);
    wheelVelocity *= 0.88;
    wheelRaf = requestAnimationFrame(step);
  };
  wheelRaf = requestAnimationFrame(step);
}

let wheelDragging = false;
let wheelLastY = 0;
rubberWheel.addEventListener("pointerdown", (e) => {
  wheelDragging = true;
  wheelLastY = e.clientY;
  wheelVelocity = 0;
  rubberWheel.setPointerCapture(e.pointerId);
});
rubberWheel.addEventListener("pointermove", (e) => {
  if (!wheelDragging) return;
  const dy = e.clientY - wheelLastY;
  wheelLastY = e.clientY;
  const scrollStep = dy * 1.85;
  scrollByDelta(scrollStep);
  wheelVelocity = scrollStep * 0.65;
});
rubberWheel.addEventListener("pointerup", (e) => {
  if (!wheelDragging) return;
  wheelDragging = false;
  rubberWheel.releasePointerCapture(e.pointerId);
  startInertia();
});
rubberWheel.addEventListener("wheel", (e) => {
  e.preventDefault();
  scrollByDelta((e.deltaY || e.deltaX) * 0.55);
});

let holdTimer = null;
function bindArrowButton(btn, step) {
  btn.addEventListener("pointerdown", () => {
    scrollByDelta(step);
    holdTimer = setInterval(() => scrollByDelta(step * 0.6), 60);
  });
  const stop = () => {
    if (holdTimer) {
      clearInterval(holdTimer);
      holdTimer = null;
    }
  };
  btn.addEventListener("pointerup", stop);
  btn.addEventListener("pointerleave", stop);
}
bindArrowButton(wheelUpBtn, -48);
bindArrowButton(wheelDownBtn, 48);
scrollIndUp.addEventListener("click", () => scrollByDelta(-68));
scrollIndDown.addEventListener("click", () => scrollByDelta(68));
itemsList.addEventListener("scroll", updateScrollIndicators);
settingsScroll.addEventListener("scroll", updateScrollIndicators);

// =========================================================
// DRAG-TO-ANY-EDGE SNAPPING & CORNER MANUAL RESIZE
// =========================================================
let bezelDragging = false;
let bezelStartX = 0;
let bezelStartY = 0;
bezelGrip.addEventListener("pointerdown", (e) => {
  bezelDragging = true;
  bezelStartX = e.screenX;
  bezelStartY = e.screenY;
  bezelGrip.setPointerCapture(e.pointerId);
});
bezelGrip.addEventListener("pointermove", (e) => {
  if (!bezelDragging) return;
  const dx = e.screenX - bezelStartX;
  const dy = e.screenY - bezelStartY;
  if (Math.abs(dx) > 0 || Math.abs(dy) > 0) {
    bezelStartX = e.screenX;
    bezelStartY = e.screenY;
    void api.moveBy(dx, dy);
  }
});
bezelGrip.addEventListener("pointerup", async (e) => {
  if (!bezelDragging) return;
  bezelDragging = false;
  bezelGrip.releasePointerCapture(e.pointerId);
  state.settings = await api.snapToNearestEdge();
  renderDevice();
});

let resizeDragging = false;
let resizeStartX = 0;
let resizeStartY = 0;
let resizeOrigW = 172;
let resizeOrigH = 326;
resizeGrip.addEventListener("pointerdown", (e) => {
  e.stopPropagation();
  resizeDragging = true;
  resizeStartX = e.screenX;
  resizeStartY = e.screenY;
  resizeOrigW = deviceShell.offsetWidth;
  resizeOrigH = deviceShell.offsetHeight;
  resizeGrip.setPointerCapture(e.pointerId);
});
resizeGrip.addEventListener("pointermove", async (e) => {
  if (!resizeDragging) return;
  const edge = state.settings?.dockEdge || "left";
  const dx = edge === "right" ? resizeStartX - e.screenX : e.screenX - resizeStartX;
  const dy = edge === "bottom" ? resizeStartY - e.screenY : e.screenY - resizeStartY;
  state.settings = await api.resizeCustom({ width: resizeOrigW + dx, height: resizeOrigH + dy });
  applyThemeAndEdge();
});
resizeGrip.addEventListener("pointerup", (e) => {
  if (!resizeDragging) return;
  resizeDragging = false;
  resizeGrip.releasePointerCapture(e.pointerId);
});

// =========================================================
// INBOUND DRAG & DROP
// =========================================================
deviceScreen.addEventListener("dragover", (e) => {
  if (!state.license?.unlocked || !state.settings?.consentGranted) return;
  e.preventDefault();
  e.dataTransfer.dropEffect = "copy";
  dropOverlay.classList.remove("hidden");
});
deviceScreen.addEventListener("dragleave", (e) => {
  if (!deviceScreen.contains(e.relatedTarget)) {
    dropOverlay.classList.add("hidden");
  }
});
deviceScreen.addEventListener("drop", async (e) => {
  e.preventDefault();
  dropOverlay.classList.add("hidden");
  if (!state.license?.unlocked || !state.settings?.consentGranted) return;

  const files = Array.from(e.dataTransfer.files || []);
  if (files.length > 0) {
    const paths = files.map((f) => api.getFilePathFromDrop(f)).filter(Boolean);
    if (paths.length > 0) {
      const res = await api.importPaths(paths);
      if (res?.ok) {
        showToast(`Imported ${res.added.length} item(s)`);
        await loadItems();
      } else if (res?.errors?.length) {
        showToast(res.errors[0]);
      }
      return;
    }
  }

  const droppedText = e.dataTransfer.getData("text/plain");
  if (droppedText && droppedText.trim()) {
    const item = await api.addManualText(droppedText, "Drag & Drop");
    if (item) {
      showToast("Text saved");
      await loadItems();
    }
  }
});

// =========================================================
// BUTTON & FORM EVENTS
// =========================================================
edgeHandle.addEventListener("click", () => void setExpanded(!state.expanded));

document.querySelectorAll(".phys-btn").forEach((btn) => {
  btn.addEventListener("click", () => void switchSection(btn.dataset.section));
});

btnCloseSettings.addEventListener("click", () => {
  void switchSection(state.lastContentSection || "copy");
});

btnSizePlus.addEventListener("click", async () => {
  state.settings = await api.stepSize(16);
  applyThemeAndEdge();
  showToast(`${state.settings.deviceSize.width}×${state.settings.deviceSize.height}`);
});
btnSizeMinus.addEventListener("click", async () => {
  state.settings = await api.stepSize(-16);
  applyThemeAndEdge();
  showToast(`${state.settings.deviceSize.width}×${state.settings.deviceSize.height}`);
});

btnSearchToggle.addEventListener("click", () => {
  state.searchOpen = !state.searchOpen;
  searchRow.classList.toggle("hidden", !state.searchOpen);
  if (state.searchOpen) {
    searchInput.focus();
  } else {
    state.search = "";
    searchInput.value = "";
    void loadItems();
  }
});

let searchTimer = null;
searchInput.addEventListener("input", () => {
  clearTimeout(searchTimer);
  searchTimer = setTimeout(() => {
    state.search = searchInput.value;
    void loadItems();
  }, 140);
});

btnAddItem.addEventListener("click", () => {
  if (state.section === "images") {
    void handlePickFiles();
  } else {
    openManualTextEditor();
  }
});

document.getElementById("btn-cancel-add-text").addEventListener("click", () => {
  state.isAddingText = false;
  renderDevice();
});
document.getElementById("btn-paste-manual").addEventListener("click", async () => {
  try {
    const txt = await navigator.clipboard.readText();
    const ta = document.getElementById("manual-text-input");
    ta.value = ta.value ? `${ta.value}\n${txt}` : txt;
  } catch {
    showToast("Paste failed");
  }
});
document.getElementById("btn-open-notepad").addEventListener("click", async () => {
  const res = await api.openNotepad();
  if (res?.ok) {
    showToast("Save & close Notepad to import");
    state.isAddingText = false;
    renderDevice();
  } else {
    showToast(res?.error || "Notepad unavailable");
  }
});
document.getElementById("btn-save-manual-text").addEventListener("click", async () => {
  const txt = document.getElementById("manual-text-input").value;
  if (!txt.trim()) return;
  const item = await api.addManualText(txt, "Manual Entry");
  if (item) {
    state.isAddingText = false;
    showToast("Saved to Copy");
    await loadItems();
    renderDevice();
  }
});

document.getElementById("btn-close-preview").addEventListener("click", () => {
  state.previewItem = null;
  renderDevice();
});

loginForm.addEventListener("submit", async (e) => {
  e.preventDefault();
  loginError.classList.add("hidden");
  const btn = document.getElementById("btn-login");
  btn.disabled = true;
  btn.textContent = "...";

  try {
    const res = await api.login({
      serverUrl: document.getElementById("login-server").value.trim(),
      email: document.getElementById("login-email").value.trim(),
      password: document.getElementById("login-password").value,
    });
    if (!res.ok) {
      loginError.textContent = res.error || "Login failed";
      loginError.classList.remove("hidden");
    } else {
      state.license = res.state;
      state.settings = await api.getSettings();
      renderDevice();
      await loadItems();
    }
  } catch {
    loginError.textContent = "Print Hub unreachable";
    loginError.classList.remove("hidden");
  } finally {
    btn.disabled = false;
    btn.textContent = "Sign In";
  }
});

document.getElementById("btn-reverify").addEventListener("click", async () => {
  state.license = await api.verifyNow();
  renderDevice();
  await loadItems();
});

document.getElementById("btn-renew-membership").addEventListener("click", () => {
  const baseUrl = state.settings?.serverUrl || "https://os-main-blush.vercel.app";
  void api.openExternal(`${baseUrl}/operator/special-features`);
});

document.getElementById("btn-signout-locked").addEventListener("click", async () => {
  state.license = await api.signOut();
  renderDevice();
});

document.getElementById("btn-accept-consent").addEventListener("click", async () => {
  const res = await api.grantConsent(true);
  state.settings.consentGranted = res.consentGranted;
  state.settings.monitoringEnabled = res.monitoringEnabled;
  renderDevice();
  await loadItems();
});

// IPC Listeners
api.onLicenseChanged((nextLicense) => {
  state.license = nextLicense;
  renderDevice();
  if (nextLicense.unlocked) void loadItems();
});

api.onItemCaptured(() => {
  if (state.expanded && state.section !== "settings") {
    void loadItems();
  }
});

api.onSensitiveSkipped((src) => {
  showToast(`Skipped secret from ${src}`);
});

api.onExpandedSync((expanded) => {
  void setExpanded(expanded, true);
});

api.onEdgeSync((edge) => {
  if (state.settings) {
    state.settings.dockEdge = edge;
    applyThemeAndEdge();
  }
});

api.onSystemThemeChanged((isDark) => {
  if (state.settings) {
    state.settings.systemDark = isDark;
    applyThemeAndEdge();
  }
});

api.onUpdateProgress((prog) => {
  state.updateProgress = prog?.percent || 0;
  if (state.section === "settings" && state.updateDownloading) {
    const fill = settingsScroll.querySelector(".progress-fill");
    if (fill) fill.style.width = `${state.updateProgress}%`;
  }
});

api.onUpdateAvailable((info) => {
  state.updateInfo = info;
  showToast(`Update v${info.latestVersion} available`);
});

// Bootstrap
(async function init() {
  state.settings = await api.getSettings();
  state.license = await api.getLicenseState();
  state.expanded = Boolean(state.settings?.isExpanded);
  document.getElementById("login-server").value =
    state.settings?.serverUrl || "https://os-main-blush.vercel.app";

  if (state.expanded) {
    rootEl.classList.remove("collapsed");
  } else {
    rootEl.classList.add("collapsed");
  }
  renderDevice();
  if (state.expanded) {
    await loadItems();
  }
})();
