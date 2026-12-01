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
  search: "",
  searchOpen: false,
  license: null,
  settings: null,
  items: [],
  previewItem: null,
  isAddingText: false,
  devices: null,
  updateInfo: null,
  updateDownloading: false,
  updateReady: false,
  updateProgress: 0,
  updateError: null,
  confirmClear: false,
  wheelOffset: 0,
};

const rootEl = document.getElementById("companion-root");
const edgeHandle = document.getElementById("edge-handle");
const bezelGrip = document.getElementById("bezel-grip");
const deviceScreen = document.getElementById("device-screen");
const screenTitle = document.getElementById("screen-title");
const statusDot = document.getElementById("status-dot");
const btnSearchToggle = document.getElementById("btn-search-toggle");
const btnAddItem = document.getElementById("btn-add-item");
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

function applyThemeAndEdge() {
  const edge = state.settings?.dockEdge || "left";
  const theme = state.settings?.theme || "system";
  const systemDark = state.settings?.systemDark ?? true;
  const isDark = theme === "dark" || (theme === "system" && systemDark);
  const reduced = Boolean(state.settings?.reducedMotion);

}
document.body.className = `edge-${edge} ${isDark ? "theme-dark" : "theme-light"} ${reduced ? "reduced-motion" : ""}`;
}

async function setExpanded(expanded, immediate = false) {
  state.expanded = Boolean(expanded);
  const reduced = Boolean(state.settings?.reducedMotion) || immediate;
  async function setExpanded(expanded, immediate = false) {
    state.expanded = Boolean(expanded);
    const reduced = Boolean(state.settings?.reducedMotion) || immediate;

    if (state.expanded) {
      await api.setExpanded(true);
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
      document.body.className = `edge-${edge} ${isDark ? "theme-dark" : "theme-light"} ${reduced ? "reduced-motion" : ""}`;
    } else {
      if (!reduced) {
        rootEl.classList.add("sliding-in");
        setTimeout(async () => {
          rootEl.classList.add("collapsed");
          rootEl.classList.remove("sliding-in");
          await api.setExpanded(false);
        }, 220);
      } else {
        rootEl.classList.add("collapsed");
        if (state.expanded) {
          await api.setExpanded(true);
          if (!reduced) {
            rootEl.classList.add("sliding-in");
            rootEl.classList.remove("collapsed");
            requestAnimationFrame(() => {
              requestAnimationFrame(() => {
                rootEl.classList.remove("sliding-in");
                await api.setExpanded(false);
              }
      }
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
      if (!reduced) {
        rootEl.classList.add("sliding-in");
        setTimeout(async () => {
          rootEl.classList.add("collapsed");
          rootEl.classList.remove("sliding-in");
          await api.setExpanded(false);
        }, 220);
      } else {
        rootEl.classList.add("collapsed");
        rootEl.classList.remove("sliding-in");
        await api.setExpanded(false);
      }
    }
  }

  function renderShell() {
    async function setExpanded(expanded, immediate = false) {
      state.expanded = Boolean(expanded);
      const reduced = Boolean(state.settings?.reducedMotion) || immediate;
      function renderDevice() {
        applyThemeAndEdge();
        function renderDevice() {
          applyThemeAndEdge();

          if (state.expanded) {
            quickBar.classList.add("hidden");
            expandedPanel.classList.remove("hidden");
            await api.setExpanded(true);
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
            expandedPanel.classList.add("hidden");
            quickBar.classList.remove("hidden");
            if (!reduced) {
              rootEl.classList.add("sliding-in");
              setTimeout(async () => {
                rootEl.classList.add("collapsed");
                rootEl.classList.remove("sliding-in");
                await api.setExpanded(false);
              }, 220);
            } else {
              rootEl.classList.add("collapsed");
              rootEl.classList.remove("sliding-in");
              await api.setExpanded(false);
            }
          }
        }
        const unlocked = Boolean(state.license?.unlocked);
        const monitoring = Boolean(state.settings?.monitoringEnabled);
        statusDot.className = "status-dot " + (!unlocked ? "locked" : monitoring ? "" : "paused");
        screenTitle.textContent = SECTION_TITLES[state.section] || "Saved Text";
        const unlocked = Boolean(state.license?.unlocked);
        const monitoring = Boolean(state.settings?.monitoringEnabled);
        statusDot.className = "status-dot " + (!unlocked ? "locked" : monitoring ? "" : "paused");
        screenTitle.textContent = SECTION_TITLES[state.section] || "Saved Text";

        // Update status indicators
        function renderDevice() {
          applyThemeAndEdge();
          document.querySelectorAll(".phys-btn").forEach((btn) => {
            btn.classList.toggle("active", btn.dataset.section === state.section);
          });
          document.querySelectorAll(".phys-btn").forEach((btn) => {
            btn.classList.toggle("active", btn.dataset.section === state.section);
          });

          const unlocked = Boolean(state.license?.unlocked);
          const monitoring = Boolean(state.settings?.monitoringEnabled);
          statusDot.className = "status-dot " + (!unlocked ? "locked" : monitoring ? "" : "paused");
          screenTitle.textContent = SECTION_TITLES[state.section] || "Copy";
          const showContentActions =
            unlocked &&
            state.settings?.consentGranted &&
            state.section !== "settings" &&
            !state.isAddingText &&
            !state.previewItem;
          const showContentActions =
            unlocked &&
            state.settings?.consentGranted &&
            state.section !== "settings" &&
            !state.isAddingText &&
            !state.previewItem;

          qbStatusDot.className = "status-dot " + (!unlocked ? "locked" : monitoring ? "on" : "paused");
          monitorToggle.className = "icon-pill " + (!unlocked ? "paused" : monitoring ? "on" : "paused");
          monitorLabel.textContent = !unlocked ? "LOCKED" : monitoring ? "ON" : "PAUSED";
          document.querySelectorAll(".phys-btn").forEach((btn) => {
            btn.classList.toggle("active", btn.dataset.section === state.section);
          });
          btnAddItem.classList.toggle("hidden", !showContentActions);
          btnSearchToggle.classList.toggle("hidden", !showContentActions);
          if (!showContentActions) {
            searchRow.classList.add("hidden");
          } else {
            searchRow.classList.toggle("hidden", !state.searchOpen);
          }
          btnAddItem.classList.toggle("hidden", !showContentActions);
          btnSearchToggle.classList.toggle("hidden", !showContentActions);
          if (!showContentActions) {
            searchRow.classList.add("hidden");
          } else {
            searchRow.classList.toggle("hidden", !state.searchOpen);
          }

          // Gate routing
          const showContentActions =
            unlocked &&
            state.settings?.consentGranted &&
            state.section !== "settings" &&
            !state.isAddingText &&
            !state.previewItem;
          authView.classList.add("hidden");
          consentView.classList.add("hidden");
          contentView.classList.add("hidden");
          addTextView.classList.add("hidden");
          previewView.classList.add("hidden");
          settingsView.classList.add("hidden");
          authView.classList.add("hidden");
          consentView.classList.add("hidden");
          contentView.classList.add("hidden");
          addTextView.classList.add("hidden");
          previewView.classList.add("hidden");
          settingsView.classList.add("hidden");

          btnAddItem.classList.toggle("hidden", !showContentActions);
          btnSearchToggle.classList.toggle("hidden", !showContentActions);
          if (!showContentActions) {
            searchRow.classList.add("hidden");
          } else {
            searchRow.classList.toggle("hidden", !state.searchOpen);
          }
          if (state.section === "settings") {
            settingsView.classList.remove("hidden");
            void renderSettings();
            return;
          }
          if (state.section === "settings") {
            settingsView.classList.remove("hidden");
            void renderSettings();
            return;
          }

          authView.classList.add("hidden");
          consentView.classList.add("hidden");
          workspaceView.classList.add("hidden");
          contentView.classList.add("hidden");
          addTextView.classList.add("hidden");
          previewView.classList.add("hidden");
          settingsView.classList.add("hidden");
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

          if (state.section === "settings") {
            settingsView.classList.remove("hidden");
            void renderSettings();
            return;
          }
          if (!state.settings?.consentGranted) {
            consentView.classList.remove("hidden");
            return;
          }
          if (!state.settings?.consentGranted) {
            consentView.classList.remove("hidden");
            return;
          }

          if (!unlocked) {
            authView.classList.remove("hidden");
            if (state.license?.authenticated) {
              gateTitle.textContent = "Membership Required";
              gateReason.textContent = state.license.reason || "Your membership is inactive or expired.";
              gateTitle.textContent = "Membership Locked";
              gateReason.textContent = state.license.reason || "Membership inactive or expired.";
              loginForm.classList.add("hidden");
              lockedActions.classList.remove("hidden");
            } else {
              gateTitle.textContent = "Sign in to Print Hub";
              gateReason.textContent = "Authorize this Windows PC with your Print Hub account.";
              gateTitle.textContent = "Print Hub Login";
              gateReason.textContent = "Sign in to unlock your clipboard device.";
              loginForm.classList.remove("hidden");
              lockedActions.classList.add("hidden");
            }
            return;
          }
          if (state.isAddingText) {
            addTextView.classList.remove("hidden");
            return;
          }
          if (state.isAddingText) {
            addTextView.classList.remove("hidden");
            return;
          }

          if (!state.settings?.consentGranted) {
            consentView.classList.remove("hidden");
            return;
          }
          if (state.previewItem) {
            previewView.classList.remove("hidden");
            renderPreview();
            return;
          }
          if (state.previewItem) {
            previewView.classList.remove("hidden");
            renderPreview();
            return;
          }

          workspaceView.classList.remove("hidden");
          const email = state.license?.user?.email || "";
          document.getElementById("footer-user").textContent = email;
        }
        if (state.isAddingText) {
          addTextView.classList.remove("hidden");
          return;
        }
        contentView.classList.remove("hidden");
        renderItems();
      }
      contentView.classList.remove("hidden");
      renderItems();
    }

    function updateTabButtons() {
      document.querySelectorAll(".tab-btn").forEach((btn) => {
        btn.classList.toggle("active", btn.dataset.tab === state.tab);
      });
      if (state.previewItem) {
        previewView.classList.remove("hidden");
        renderPreview();
        return;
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

      contentView.classList.remove("hidden");
      renderItems();
    }
    function createQuickActions(item) {
      const wrap = document.createElement("div");
      wrap.className = "card-hover-actions";
      function createQuickActions(item) {
        const wrap = document.createElement("div");
        wrap.className = "card-hover-actions";

        async function loadItems() {
          if (!state.license?.unlocked || !state.settings?.consentGranted) return;
          if (state.section === "settings") return;
          state.items = await api.listItems({
            category: state.tab,
            category: state.section,
            search: state.search,
            sort: state.sort,
            sort: "newest",
            limit: 150,
          });
          renderItems();
          const stats = await api.getStorageStats();
          if (stats) {
            document.getElementById("footer-stats").textContent = `${stats.totalCount} items · ${formatBytes(stats.totalBytes)}`;
          }
          updateScrollIndicators();
        }
        const copyBtn = document.createElement("button");
        copyBtn.className = "mini-act-btn";
        copyBtn.title = "Copy";
        copyBtn.textContent = "⧉";
        copyBtn.addEventListener("click", async (e) => {
          e.stopPropagation();
          const ok = await api.copyItem(item.id);
          if (ok) showToast("Copied");
        });
        const copyBtn = document.createElement("button");
        copyBtn.className = "mini-act-btn";
        copyBtn.title = "Copy";
        copyBtn.textContent = "⧉";
        copyBtn.addEventListener("click", async (e) => {
          e.stopPropagation();
          const ok = await api.copyItem(item.id);
          if (ok) showToast("Copied");
        });

        function createQuickActions(item) {
          const wrap = document.createElement("div");
          wrap.className = "card-hover-actions";
          const pinBtn = document.createElement("button");
          pinBtn.className = `mini-act-btn ${item.isPinned ? "pinned" : ""}`;
          pinBtn.title = item.isPinned ? "Unpin" : "Pin";
          pinBtn.textContent = "★";
          pinBtn.addEventListener("click", async (e) => {
            e.stopPropagation();
            await api.togglePin(item.id);
            await loadItems();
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

          const copyBtn = document.createElement("button");
          copyBtn.className = "mini-act-btn";
          copyBtn.title = "Copy";
          copyBtn.textContent = "⧉";
          copyBtn.addEventListener("click", async (e) => {
            e.stopPropagation();
            const ok = await api.copyItem(item.id);
            if (ok) showToast("Copied");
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
          const delBtn = document.createElement("button");
          delBtn.className = "mini-act-btn del";
          delBtn.title = "Delete";
          delBtn.textContent = "✕";
          delBtn.addEventListener("click", async (e) => {
            e.stopPropagation();
            await api.deleteItem(item.id);
            await loadItems();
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
          wrap.append(copyBtn, pinBtn, delBtn);
          return wrap;
        }
        wrap.append(copyBtn, pinBtn, delBtn);
        return wrap;
      }

      const delBtn = document.createElement("button");
      delBtn.className = "mini-act-btn del";
      delBtn.title = "Delete";
      delBtn.textContent = "✕";
      delBtn.addEventListener("click", async (e) => {
        e.stopPropagation();
        await api.deleteItem(item.id);
        await loadItems();
      });
      function renderItems() {
        itemsList.innerHTML = "";
        if (state.items.length === 0) {
          const empty = document.createElement("div");
          empty.className = "empty-state";
          const msg = document.createElement("p");
          msg.className = "empty-text";
          function resolveImgUrl(p) {
            if (!p) return "";
            if (p.startsWith("data:") || p.startsWith("http:") || p.startsWith("https:")) return p;
            return `file:///${p.replace(/\\/g, "/")}`;
          }

          wrap.append(copyBtn, pinBtn, delBtn);
          return wrap;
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
          function renderItems() {
            itemsList.innerHTML = "";
            if (state.items.length === 0) {
              const empty = document.createElement("div");
              empty.className = "empty-state";
              const msg = document.createElement("p");
              msg.className = "empty-text";

              function renderItems() {
                itemsList.innerHTML = "";
                if (state.items.length === 0) {
                  const empty = document.createElement("div");
                  empty.className = "empty-state";
                  empty.textContent =
                    state.tab === "copy"
                      ? "No copied text yet. Copy from Notepad, Word, WhatsApp, or Chrome!"
                      : state.tab === "images"
                        ? "No copied images yet. Copy a screenshot or web image!"
                        : "No pinned items yet. Pin text or images from Copy / Images.";
                  const msg = document.createElement("p");
                  msg.className = "empty-text";
                  itemsList.appendChild(empty);
                  updateScrollIndicators();
                  return;
                }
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

                const actionBtn = document.createElement("button");
                actionBtn.className = "btn-solid-sm";
                for (const item of state.items) {
                  const card = document.createElement("div");
                  card.className = "item-card";
                  card.draggable = true;
                  itemsList.appendChild(empty);
                  updateScrollIndicators();
                  return;
                }

                if (state.section === "copy") {
                  msg.textContent = "No text yet. Copy text or add it manually.";
                  actionBtn.textContent = "+ Add Text";
                  actionBtn.addEventListener("click", openManualTextEditor);
                } else if (state.section === "images") {
                  msg.textContent = "No images yet. Copy, drag one here, or add an image.";
                  actionBtn.textContent = "+ Add Image";
                  actionBtn.addEventListener("click", handlePickImages);
                } else if (state.section === "files") {
                  msg.textContent = "No files yet. Drag files here or select files.";
                  actionBtn.textContent = "+ Add Files";
                  actionBtn.addEventListener("click", handlePickFiles);
                } else {
                  msg.textContent = "No pinned items yet. Pin something to keep it here.";
                  actionBtn.textContent = "+ Add Text";
                  actionBtn.addEventListener("click", openManualTextEditor);
                }
                for (const item of state.items) {
                  const card = document.createElement("div");
                  card.className = "item-card";
                  card.draggable = true;

                  empty.append(msg, actionBtn);
                  itemsList.appendChild(empty);
                  updateScrollIndicators();
                  return;
                  card.addEventListener("dragstart", (e) => {
                    if (item.type === "text" && item.content) {
                      e.dataTransfer.setData("text/plain", item.content);
                      e.dataTransfer.effectAllowed = "copy";
                    } else if (item.type === "image" || item.type === "file") {
                      e.preventDefault();
                      api.startDragImage(item.id);
                    }
                  });
                  card.addEventListener("dragstart", (e) => {
                    if (item.type === "text" && item.content) {
                      e.dataTransfer.setData("text/plain", item.content);
                      e.dataTransfer.effectAllowed = "copy";
                    } else if (item.type === "image" || item.type === "file") {
                      e.preventDefault();
                      api.startDragImage(item.id);
                    }
                  });

                  for (const item of state.items) {
                    const card = document.createElement("div");
                    card.className = "item-card";
                    card.draggable = true;
                    card.addEventListener("click", () => {
                      state.previewItem = item;
                      renderDevice();
                    });
                    card.addEventListener("click", () => {
                      state.previewItem = item;
                      renderDevice();
                    });

                    // Cross-app Drag-and-Drop
                    card.addEventListener("dragstart", (e) => {
                      if (item.type === "text" && item.content) {
                        e.dataTransfer.setData("text/plain", item.content);
                        e.dataTransfer.effectAllowed = "copy";
                      } else if (item.type === "image") {
                      } else if (item.type === "image" || item.type === "file") {
                        e.preventDefault();
                        api.startDragImage(item.id);
                      }
                    });
                    if (item.type === "image") {
                      card.classList.add("image-card");
                      const img = document.createElement("img");
                      img.loading = "lazy";
                      const thumb = item.thumbnailPath || item.imagePath || "";
                      img.src = `file:///${thumb.replace(/\\/g, "/")}`;
                      img.alt = item.preview || "Saved image";
                      card.appendChild(img);
                    } else if (item.type === "file") {
                      card.classList.add("file-card");
                      const badge = document.createElement("div");
                      badge.className = "file-badge";
                      badge.textContent = (item.mimeType || "FILE").slice(0, 4);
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

                        const top = document.createElement("div");
                        top.className = "card-top";
                        card.addEventListener("click", () => {
                          state.previewItem = item;
                          renderDevice();
                        });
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
                        const snippet = document.createElement("div");
                        snippet.className = "text-card-snippet";
                        snippet.textContent = item.content || "";
                        const meta = document.createElement("div");
                        meta.className = "card-sub-meta";
                        meta.innerHTML = `<span>${item.sourceApp || "Windows"}</span><span>${formatTime(item.createdAt)}</span>`;
                        card.append(snippet, meta);
                      }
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

                    const metaLeft = document.createElement("div");
                    metaLeft.className = "card-meta-left";
                    if (item.type === "image") {
                      card.classList.add("image-card");
                      const img = document.createElement("img");
                      img.loading = "lazy";
                      const thumb = item.thumbnailPath || item.imagePath || "";
                      img.src = `file:///${thumb.replace(/\\/g, "/")}`;
                      img.alt = item.preview || "Saved image";
                      card.appendChild(img);
                    } else if (item.type === "file") {
                      card.classList.add("file-card");
                      const badge = document.createElement("div");
                      badge.className = "file-badge";
                      badge.textContent = (item.mimeType || "FILE").slice(0, 4);
                      card.appendChild(createQuickActions(item));
                      itemsList.appendChild(card);
                    }
                    updateScrollIndicators();
                  }
                  card.appendChild(createQuickActions(item));
                  itemsList.appendChild(card);
                }
                updateScrollIndicators();
              }

              if (item.type === "text") {
                const cb = document.createElement("input");
                cb.type = "checkbox";
                cb.checked = state.selectedIds.has(item.id);
                cb.addEventListener("change", () => {
                  if (cb.checked) state.selectedIds.add(item.id);
                  else state.selectedIds.delete(item.id);
                  updateMultiSelectBar();
                });
                metaLeft.appendChild(cb);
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
                const snippet = document.createElement("div");
                snippet.className = "text-card-snippet";
                snippet.textContent = item.content || "";
                const meta = document.createElement("div");
                meta.className = "card-sub-meta";
                meta.innerHTML = `<span>${item.sourceApp || "Windows"}</span><span>${formatTime(item.createdAt)}</span>`;
                card.append(snippet, meta);
              }
              function renderPreview() {
                const item = state.previewItem;
                if (!item) return;
                function renderPreview() {
                  const item = state.previewItem;
                  if (!item) return;

                  const srcPill = document.createElement("span");
                  srcPill.className = "source-pill";
                  srcPill.textContent = item.sourceApp || "Windows";
                  metaLeft.appendChild(srcPill);
                  card.appendChild(createQuickActions(item));
                  itemsList.appendChild(card);
                }
                updateScrollIndicators();
              }
              document.getElementById("preview-meta").textContent =
                item.type === "file" ? item.fileName || "File" : item.sourceApp || "Preview";
              document.getElementById("preview-meta").textContent =
                item.type === "file" ? item.fileName || "File" : item.sourceApp || "Preview";

              const timeSpan = document.createElement("span");
              timeSpan.textContent = formatTime(item.createdAt);
              metaLeft.appendChild(timeSpan);
              function renderPreview() {
                const item = state.previewItem;
                if (!item) return;
                const body = document.getElementById("preview-body");
                body.innerHTML = "";
                const body = document.getElementById("preview-body");
                body.innerHTML = "";

                const actions = document.createElement("div");
                actions.className = "card-actions";
                document.getElementById("preview-meta").textContent =
                  item.type === "file" ? item.fileName || "File" : item.sourceApp || "Preview";
                if (item.type === "image" && item.imagePath) {
                  const img = document.createElement("img");
                  img.className = "preview-img-full";
                  img.src = `file:///${item.imagePath.replace(/\\/g, "/")}`;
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

                const copyBtn = document.createElement("button");
                copyBtn.className = "card-btn";
                copyBtn.textContent = "Copy";
                copyBtn.addEventListener("click", async () => {
                  const ok = await api.copyItem(item.id);
                  if (ok) showToast(item.type === "image" ? "Image copied to clipboard" : "Copied to clipboard");
                });
                const body = document.getElementById("preview-body");
                body.innerHTML = "";
                const actions = document.getElementById("preview-actions");
                actions.innerHTML = "";
                const actions = document.getElementById("preview-actions");
                actions.innerHTML = "";

                const pinBtn = document.createElement("button");
                pinBtn.className = `card-btn ${item.isPinned ? "pinned" : ""}`;
                pinBtn.textContent = item.isPinned ? "Unpin" : "Pin";
                pinBtn.addEventListener("click", async () => {
                  await api.togglePin(item.id);
                  if (item.type === "image" && item.imagePath) {
                    const img = document.createElement("img");
                    img.className = "preview-img-full";
                    img.src = `file:///${item.imagePath.replace(/\\/g, "/")}`;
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
                  const copyBtn = document.createElement("button");
                  copyBtn.className = "btn-solid-sm";
                  copyBtn.textContent = "Copy";
                  copyBtn.addEventListener("click", async () => {
                    if (await api.copyItem(item.id)) showToast("Copied");
                  });
                  const copyBtn = document.createElement("button");
                  copyBtn.className = "btn-solid-sm";
                  copyBtn.textContent = "Copy";
                  copyBtn.addEventListener("click", async () => {
                    if (await api.copyItem(item.id)) showToast("Copied");
                  });

                  const actions = document.getElementById("preview-actions");
                  actions.innerHTML = "";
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

                  const copyBtn = document.createElement("button");
                  copyBtn.className = "btn-solid-sm";
                  copyBtn.textContent = "Copy";
                  copyBtn.addEventListener("click", async () => {
                    if (await api.copyItem(item.id)) showToast("Copied");
                  });
                  if (item.type === "file" || item.type === "image") {
                    const openBtn = document.createElement("button");
                    openBtn.className = "btn-outline-sm";
                    openBtn.textContent = "Open";
                    openBtn.addEventListener("click", () => void api.openItem(item.id));
                    actions.appendChild(openBtn);
                  }
                  if (item.type === "file" || item.type === "image") {
                    const openBtn = document.createElement("button");
                    openBtn.className = "btn-outline-sm";
                    openBtn.textContent = "Open";
                    openBtn.addEventListener("click", () => void api.openItem(item.id));
                    actions.appendChild(openBtn);
                  }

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
                  const delBtn = document.createElement("button");
                  delBtn.className = "btn-outline-sm";
                  delBtn.textContent = "Del";
                  delBtn.addEventListener("click", async () => {
                    await api.deleteItem(item.id);
                    state.previewItem = null;
                    await loadItems();
                    renderDevice();
                  });
                  const delBtn = document.createElement("button");
                  delBtn.className = "btn-outline-sm";
                  delBtn.textContent = "Del";
                  delBtn.addEventListener("click", async () => {
                    await api.deleteItem(item.id);
                    state.previewItem = null;
                    await loadItems();
                    renderDevice();
                  });

                  if (item.type === "file" || item.type === "image") {
                    const openBtn = document.createElement("button");
                    openBtn.className = "btn-outline-sm";
                    openBtn.textContent = "Open";
                    openBtn.addEventListener("click", () => void api.openItem(item.id));
                    actions.appendChild(openBtn);
                  }
                  actions.append(copyBtn, pinBtn, delBtn);
                }
  actions.append(copyBtn, pinBtn, delBtn);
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
              async function renderSettings() {
                const s = (state.settings = await api.getSettings());
                const lic = (state.license = await api.getLicenseState());
                const stats = lic?.unlocked ? await api.getStorageStats() : null;
                const devInfo = await api.getDeviceInfo();
                async function renderSettings() {
                  const s = (state.settings = await api.getSettings());
                  const lic = (state.license = await api.getLicenseState());
                  const stats = lic?.unlocked ? await api.getStorageStats() : null;
                  const devInfo = await api.getDeviceInfo();

                  actions.append(copyBtn, pinBtn, delBtn);
                }
                settingsScroll.innerHTML = "";
                settingsScroll.innerHTML = "";

                async function renderSettings() {
                  const s = (state.settings = await api.getSettings());
                  const lic = (state.license = await api.getLicenseState());
                  const stats = lic?.unlocked ? await api.getStorageStats() : null;
                  const devInfo = await api.getDeviceInfo();
                  // macOS Accessibility Permission notice (honest platform check)
                  if (s.platform === "darwin" && !s.macAccessibilityGranted) {
                    const permCard = document.createElement("div");
                    permCard.className = "set-card";
                    permCard.innerHTML = `
  if (s.platform === "darwin" && !s.macAccessibilityGranted) {
    const permCard = document.createElement("div");
    permCard.className = "set-card";
    permCard.innerHTML = `
                      < div class="set-title" > macOS Permission</div >
                        <div class="error-msg">Grant Accessibility permission in System Settings → Privacy & Security → Accessibility for full desktop integration.</div>
                    `;
                    settingsScroll.appendChild(permCard);
                  }
    settingsScroll.appendChild(permCard);
  }

                  settingsScroll.innerHTML = "";

                  // 1. Account & Login
                  const accCard = document.createElement("div");
                  accCard.className = "set-card";
                  accCard.innerHTML = `
                    // 1. Account & Login
                    const accCard = document.createElement("div");
                    accCard.className = "set-card";
                    accCard.innerHTML = `
                    < div class="set-title" > Account</div >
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
                        state.section = "copy";
                        renderDevice();
                      }
                    });
                    accCard.appendChild(accBtn);
                    settingsScroll.appendChild(accCard);
                    `;
  const accBtn = document.createElement("button");
  accBtn.className = lic?.authenticated ? "btn-outline-sm" : "btn-solid-sm";
  accBtn.textContent = lic?.authenticated ? "Sign Out" : "Sign In";
  accBtn.addEventListener("click", async () => {
    if (lic?.authenticated) {
      state.license = await api.signOut();
      renderDevice();
    } else {
      state.section = "copy";
      renderDevice();
    }
  });
  accCard.appendChild(accBtn);
  settingsScroll.appendChild(accCard);

            // 2. Membership
            const memCard = document.createElement("div");
            memCard.className = "set-card";
            const mStatus = lic?.membership?.status || "unknown";
            const mPlan = lic?.membership?.planTier || "Print Hub";
            memCard.innerHTML = `
                    // 2. Membership
                    const memCard = document.createElement("div");
                    memCard.className = "set-card";
                    const mStatus = lic?.membership?.status || "unknown";
                    const mPlan = lic?.membership?.planTier || "Print Hub";
                    memCard.innerHTML = `
  // 2. Membership
  const memCard = document.createElement("div");
  memCard.className = "set-card";
  const mStatus = lic?.membership?.status || "unknown";
  const mPlan = lic?.membership?.planTier || "Print Hub";
  memCard.innerHTML = `
                      < div class="set-title" > Membership</div >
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
                    void api.openExternal(`${ s.serverUrl || "http://localhost:8080" } /operator/special - features`);
                  });
                  memRow.append(verifyBtn, renewBtn);
                  memCard.appendChild(memRow);
                  settingsScroll.appendChild(memCard);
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
                    void api.openExternal(`${ s.serverUrl || "https://os-main-blush.vercel.app" } /operator/clipboard`);
                  });
                  memRow.append(verifyBtn, renewBtn);
                  memCard.appendChild(memRow);
                  settingsScroll.appendChild(memCard);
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
    void api.openExternal(`${ s.serverUrl || "https://os-main-blush.vercel.app" } /operator/clipboard`);
  });
  memRow.append(verifyBtn, renewBtn);
  memCard.appendChild(memRow);
  settingsScroll.appendChild(memCard);

                  // 3. Device Management
                  const devCard = document.createElement("div");
                  devCard.className = "set-card";
                  devCard.innerHTML = `
                    // 3. Device Management & Rename
                    const devCard = document.createElement("div");
                    devCard.className = "set-card";
                    devCard.innerHTML = `
                    < div class="set-title" > Device</div >
    <div class="set-val">${devInfo?.deviceName || "Windows PC"}</div>
    <div class="set-title">Device</div>
    <div class="set-val">${devInfo?.osPlatform || "Desktop"}</div>
    <div class="set-val">${(devInfo?.deviceId || "").slice(0, 16)}...</div>
                  `;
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
                          dRow.innerHTML = `< span class="set-val" > ${d.deviceName || d.deviceId.slice(0, 8)}</span > `;
                          if (!d.revokedAt) {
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
                    `;
  const renameRow = document.createElement("div");
  renameRow.className = "editor-actions";
  const renameInput = document.createElement("input");
  renameInput.type = "text";
  renameInput.value = devInfo?.deviceName || "Desktop PC";
  renameInput.style.cssText =
    "flex:1;min-width:0;height:22px;border-radius:5px;border:1px solid rgba(148,163,184,0.25);background:var(--screen-bg);color:var(--text-primary);font-size:9px;padding:0 5px;";
  const renameBtn = document.createElement("button");
  renameBtn.className = "btn-outline-sm";
  renameBtn.style.flex = "0 0 36px";
  renameBtn.textContent = "Save";
  renameBtn.addEventListener("click", async () => {
    const res = await api.renameDevice(devInfo.deviceId, renameInput.value);
    showToast(res?.ok ? "Device renamed" : res?.error || "Rename failed");
    void renderSettings();
  });
  renameRow.append(renameInput, renameBtn);
  devCard.appendChild(renameRow);

            const delBtn = document.createElement("button");
            delBtn.className = "card-btn del";
            delBtn.textContent = "✕";
            delBtn.title = "Delete item";
            delBtn.addEventListener("click", async () => {
              state.selectedIds.delete(item.id);
              await api.deleteItem(item.id);
              await loadItems();
              // 4. Clipboard Monitoring
              const monCard = document.createElement("div");
              monCard.className = "set-card";
              monCard.innerHTML = `
                      < div class="set-title" > Monitoring</div >
                        <div class="set-val">${s.monitoringEnabled ? "Active (Local only)" : "Paused"}</div>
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

                    // 4. Clipboard Monitoring & Startup / Shortcut
                    const monCard = document.createElement("div");
                    monCard.className = "set-card";
                    monCard.innerHTML = `
  // 4. Monitoring, Startup & Shortcuts
  const monCard = document.createElement("div");
  monCard.className = "set-card";
  monCard.innerHTML = `
                      < div class="set-title" > Monitoring & System</div >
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
                  settingsScroll.appendChild(monCard);
                  const monBtn = document.createElement("button");
                  monBtn.className = s.monitoringEnabled ? "btn-outline-sm" : "btn-solid-sm";
                  monBtn.textContent = s.monitoringEnabled ? "Pause Capture" : "Resume Capture";
                  monBtn.addEventListener("click", async () => {
                    const next = await api.toggleMonitoring(!s.monitoringEnabled);
                    state.settings.monitoringEnabled = next;
                    renderDevice();
                  });
                  monCard.appendChild(monBtn);
  const monBtn = document.createElement("button");
  monBtn.className = s.monitoringEnabled ? "btn-outline-sm" : "btn-solid-sm";
  monBtn.textContent = s.monitoringEnabled ? "Pause Capture" : "Resume Capture";
  monBtn.addEventListener("click", async () => {
    const next = await api.toggleMonitoring(!s.monitoringEnabled);
    state.settings.monitoringEnabled = next;
    renderDevice();
  });
  monCard.appendChild(monBtn);

                  // 5. Position & Appearance
                  const posCard = document.createElement("div");
                  posCard.className = "set-card";
                  posCard.innerHTML = `< div class="set-title" > Position & Theme</div > `;
                  const sysGroup = document.createElement("div");
                  sysGroup.className = "pill-group";
                  const startupBtn = document.createElement("button");
                  startupBtn.className = `pill - opt ${ s.launchOnStartup ? "active" : "" } `;
                  startupBtn.textContent = s.launchOnStartup ? "Startup: On" : "Startup: Off";
                  startupBtn.addEventListener("click", async () => {
                    state.settings = await api.setStartup(!s.launchOnStartup);
                    void renderSettings();
                  });
  const sysGroup = document.createElement("div");
  sysGroup.className = "pill-group";
  const startupBtn = document.createElement("button");
  startupBtn.className = `pill - opt ${ s.launchOnStartup ? "active" : "" } `;
  startupBtn.textContent = s.launchOnStartup ? "Startup: On" : "Startup: Off";
  startupBtn.addEventListener("click", async () => {
    state.settings = await api.setStartup(!s.launchOnStartup);
    void renderSettings();
  });

                  const edgeGroup = document.createElement("div");
                  edgeGroup.className = "pill-group";
                  for (const edge of ["left", "right", "top", "bottom"]) {
                    const b = document.createElement("button");
                    b.className = `pill - opt ${ s.dockEdge === edge ? "active" : "" } `;
                    b.textContent = edge[0].toUpperCase() + edge.slice(1);
                    b.addEventListener("click", async () => {
                      await api.setEdge(edge);
                      state.settings.dockEdge = edge;
                      applyThemeAndEdge();
                      void renderSettings();
                    });
                    edgeGroup.appendChild(b);
                  }
                  posCard.appendChild(edgeGroup);
                  const aotBtn = document.createElement("button");
                  aotBtn.className = `pill - opt ${ s.alwaysOnTop ? "active" : "" } `;
                  aotBtn.textContent = s.alwaysOnTop ? "On Top: Yes" : "On Top: No";
                  aotBtn.addEventListener("click", async () => {
                    state.settings.alwaysOnTop = await api.setAlwaysOnTop(!s.alwaysOnTop);
                    void renderSettings();
                  });
                  sysGroup.append(startupBtn, aotBtn);
                  monCard.appendChild(sysGroup);
  const aotBtn = document.createElement("button");
  aotBtn.className = `pill - opt ${ s.alwaysOnTop ? "active" : "" } `;
  aotBtn.textContent = s.alwaysOnTop ? "On Top: Yes" : "On Top: No";
  aotBtn.addEventListener("click", async () => {
    state.settings.alwaysOnTop = await api.setAlwaysOnTop(!s.alwaysOnTop);
    void renderSettings();
  });
  sysGroup.append(startupBtn, aotBtn);
  monCard.appendChild(sysGroup);

                  actions.append(copyBtn, pinBtn, delBtn);
                  top.append(metaLeft, actions);
                  card.appendChild(top);
                  const themeGroup = document.createElement("div");
                  themeGroup.className = "pill-group";
                  for (const t of ["system", "dark", "light"]) {
                    const b = document.createElement("button");
                    b.className = `pill - opt ${ s.theme === t ? "active" : "" } `;
                    b.textContent = t[0].toUpperCase() + t.slice(1);
                    b.addEventListener("click", async () => {
                      state.settings = await api.updatePref("theme", t);
                      applyThemeAndEdge();
                      void renderSettings();
                    });
                    themeGroup.appendChild(b);
                  }
                  const motionBtn = document.createElement("button");
                  motionBtn.className = `pill - opt ${ s.reducedMotion ? "active" : "" } `;
                  motionBtn.textContent = s.reducedMotion ? "Motion: Off" : "Motion: On";
                  motionBtn.addEventListener("click", async () => {
                    state.settings = await api.updatePref("reducedMotion", !s.reducedMotion);
                    applyThemeAndEdge();
                    void renderSettings();
                  });
                  themeGroup.appendChild(motionBtn);
                  posCard.appendChild(themeGroup);
                  settingsScroll.appendChild(posCard);
                  const scGroup = document.createElement("div");
                  scGroup.className = "pill-group";
                  for (const sc of [
                    { acc: "CommandOrControl+Shift+V", label: "Ctrl+Shift+V" },
                    { acc: "CommandOrControl+Alt+V", label: "Ctrl+Alt+V" },
                  ]) {
                    const b = document.createElement("button");
                    b.className = `pill - opt ${ s.globalShortcut === sc.acc ? "active" : "" } `;
                    b.textContent = sc.label;
                    b.addEventListener("click", async () => {
                      const ok = await api.setShortcut(sc.acc);
                      if (ok) {
                        state.settings.globalShortcut = sc.acc;
                        showToast(`Shortcut: ${ sc.label } `);
                        void renderSettings();
                      }
                    });
                    scGroup.appendChild(b);
                  }
                  monCard.appendChild(scGroup);
                  settingsScroll.appendChild(monCard);
  const scGroup = document.createElement("div");
  scGroup.className = "pill-group";
  for (const sc of [
    { acc: "CommandOrControl+Shift+V", label: "Ctrl+Shift+V" },
    { acc: "CommandOrControl+Alt+V", label: "Ctrl+Alt+V" },
  ]) {
    const b = document.createElement("button");
    b.className = `pill - opt ${ s.globalShortcut === sc.acc ? "active" : "" } `;
    b.textContent = sc.label;
    b.addEventListener("click", async () => {
      const ok = await api.setShortcut(sc.acc);
      if (ok) {
        state.settings.globalShortcut = sc.acc;
        showToast(`Shortcut: ${ sc.label } `);
        void renderSettings();
      }
    });
    scGroup.appendChild(b);
  }
  monCard.appendChild(scGroup);
  settingsScroll.appendChild(monCard);

                  if (item.type === "text") {
                    const p = document.createElement("div");
                    p.className = "text-preview";
                    p.textContent = item.content || "";
                    card.appendChild(p);
                  } else if (item.type === "image") {
                    const wrap = document.createElement("div");
                    wrap.className = "image-preview-wrap";
                    // 6. Storage
                    const stCard = document.createElement("div");
                    stCard.className = "set-card";
                    stCard.innerHTML = `
                    // 5. Position & Appearance
                    const posCard = document.createElement("div");
                    posCard.className = "set-card";
                    posCard.innerHTML = `< div class="set-title" > Position & Theme</div > `;
                    posCard.innerHTML = `<div class="set-title">Position & Theme</div>`;

                    const edgeGroup = document.createElement("div");
                    edgeGroup.className = "pill-group";
                    for (const edge of ["left", "right", "top", "bottom"]) {
                      const b = document.createElement("button");
                      b.className = `pill - opt ${s.dockEdge === edge ? "active" : ""} `;
                      b.className = `pill-opt ${s.dockEdge === edge ? "active" : ""}`;
                      b.textContent = edge[0].toUpperCase() + edge.slice(1);
                      b.addEventListener("click", async () => {
                        await api.setEdge(edge);
                        state.settings.dockEdge = edge;
                        applyThemeAndEdge();
                        void renderSettings();
                      });
                      edgeGroup.appendChild(b);
                    }
                    posCard.appendChild(edgeGroup);

                    const themeGroup = document.createElement("div");
                    themeGroup.className = "pill-group";
                    for (const t of ["system", "dark", "light"]) {
                      const b = document.createElement("button");
                      b.className = `pill - opt ${s.theme === t ? "active" : ""} `;
                      b.className = `pill-opt ${s.theme === t ? "active" : ""}`;
                      b.textContent = t === "system" ? "Auto" : t[0].toUpperCase() + t.slice(1);
                      b.addEventListener("click", async () => {
                        state.settings = await api.updatePref("theme", t);
                        applyThemeAndEdge();
                        void renderSettings();
                      });
                      themeGroup.appendChild(b);
                    }
                    const motionBtn = document.createElement("button");
                    motionBtn.className = `pill - opt ${s.reducedMotion ? "active" : ""} `;
                    motionBtn.className = `pill-opt ${s.reducedMotion ? "active" : ""}`;
                    motionBtn.textContent = s.reducedMotion ? "Motion: Off" : "Motion: On";
                    motionBtn.addEventListener("click", async () => {
                      state.settings = await api.updatePref("reducedMotion", !s.reducedMotion);
                      applyThemeAndEdge();
                      void renderSettings();
                    });
                    themeGroup.appendChild(motionBtn);
                    posCard.appendChild(themeGroup);
                    settingsScroll.appendChild(posCard);

                    // 6. Storage
                    const stCard = document.createElement("div");
                    stCard.className = "set-card";
                    stCard.innerHTML = `
                      < div class="set-title" > Storage</div >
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

                  const img = document.createElement("img");
                  img.className = "thumb-img";
                  img.loading = "lazy";
                  const thumbFile = item.thumbnailPath || item.imagePath;
                  img.src = `file:///${thumbFile.replace(/\\/g, "/")}`;
                      img.addEventListener("click", () => {
                        document.getElementById("lightbox-img").src = `file:///${item.imagePath.replace(/\\/g, "/")}`;
                        document.getElementById("lightbox-meta").textContent = `${item.preview} · From ${item.sourceApp}`;
                        document.getElementById("lightbox").classList.remove("hidden");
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

                const info = document.createElement("div");
                info.className = "img-info";
                info.innerHTML = `<strong>${item.width || "?"} × ${item.height || "?"} px</strong><br/>${formatBytes(item.byteSize)}<br/>Drag image into Chrome / Print Hub`;
                // 7. App Updates
                const upCard = document.createElement("div");
                upCard.className = "set-card";
                upCard.innerHTML = `
  // 7. App Updates
  const upCard = document.createElement("div");
  upCard.className = "set-card";
  upCard.innerHTML = `
                  < div class="set-title" > App Updates</div >
                    <div class="set-val">Current: v${s.appVersion || "1.0.0"}</div>
                `;
                if (state.updateError) {
                  upCard.innerHTML += `< div class="error-msg" > ${ state.updateError }</div > `;
                } else if (state.updateInfo) {
                  upCard.innerHTML += `< div class="set-val" > ${
                  state.updateInfo.updateAvailable
                    ? `Update v${state.updateInfo.latestVersion} available`
                    : "You are up to date"
                }</div > `;
                }
                if (state.updateDownloading) {
                  upCard.innerHTML += `< div class="progress-track" > <div class="progress-fill" style="width:${state.updateProgress}%"></div></div > `;
                }
    <div class="set-title">App Updates</div>
    <div class="set-val">Current: v${s.appVersion || "1.0.0"}</div>
  `;
                if (state.updateError) {
                  upCard.innerHTML += `< div class="error-msg" > ${state.updateError}</div > `;
                  upCard.innerHTML += `<div class="error-msg">${state.updateError}</div>`;
                } else if (state.updateInfo) {
                  upCard.innerHTML += `< div class="set-val" > ${state.updateInfo.updateAvailable
                      ? `Update v${state.updateInfo.latestVersion} available`
                      : "You are up to date"
                    }</div > `;
                  upCard.innerHTML += `<div class="set-val">${state.updateInfo.updateAvailable
                      ? `Update v${state.updateInfo.latestVersion} available`
                      : "You are up to date"
                    }</div>`;
                }
                if (state.updateDownloading) {
                  upCard.innerHTML += `< div class="progress-track" > <div class="progress-fill" style="width:${state.updateProgress}%"></div></div > `;
                  upCard.innerHTML += `<div class="progress-track"><div class="progress-fill" style="width:${state.updateProgress}%"></div></div>`;
                }

                wrap.append(img, info);
                card.appendChild(wrap);
              }
              const upBtn = document.createElement("button");
              upBtn.className = "btn-solid-sm";
              if (state.updateReady) {
                upBtn.textContent = "Restart to Update";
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
                upBtn.textContent = state.updateDownloading ? `Downloading ${state.updateProgress}% ` : "Check Updates";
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
              const upBtn = document.createElement("button");
              upBtn.className = "btn-solid-sm";
              if (state.updateReady) {
                upBtn.textContent = "Restart to Update";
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
                upBtn.textContent = state.updateDownloading ? `Downloading ${state.updateProgress}% ` : "Check Updates";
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

              itemsList.appendChild(card);
              // 8. About
              const aboutCard = document.createElement("div");
              aboutCard.className = "set-card";
              aboutCard.innerHTML = `
                // 8. About
                const aboutCard = document.createElement("div");
                aboutCard.className = "set-card";
                aboutCard.innerHTML = `
              // 8. About
              const aboutCard = document.createElement("div");
              aboutCard.className = "set-card";
              aboutCard.innerHTML = `
    <div class="set-title">About</div>
    <div style="display:flex;align-items:center;gap:6px;">
      <img src="../../assets/companion-logo.svg" alt="" style="width:20px;height:20px;border-radius:5px;" />
      <div class="set-val"><strong>Print Hub Companion</strong><br/>v${s.appVersion || "1.0.0"} · Win64</div>
      <div class="set-val"><strong>Print Hub Companion</strong><br/>v${s.appVersion || "1.0.0"} · ${s.platform === "darwin" ? "macOS" : "Win64"}</div>
    </div>
  `;
              settingsScroll.appendChild(aboutCard);
              settingsScroll.appendChild(aboutCard);
              settingsScroll.appendChild(aboutCard);

              updateScrollIndicators();
            }
            updateScrollIndicators();
          }
          updateScrollIndicators();
        }

        function openManualTextEditor() {
          state.isAddingText = true;
          document.getElementById("manual-text-input").value = "";
          renderDevice();
          document.getElementById("manual-text-input").focus();
        }
        state.isAddingText = true;
        document.getElementById("manual-text-input").value = "";
        renderDevice();
        document.getElementById("manual-text-input").focus();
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
      const res = await api.pickImages();
      if (res?.ok) {
        showToast(`Added ${res.added.length} image(s)`);
        await loadItems();
      } else if (res?.errors?.length) {
        showToast(res.errors[0]);
      }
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

    function updateMultiSelectBar() {
      const count = state.selectedIds.size;
      if (count > 0) {
        multiselectBar.classList.remove("hidden");
        multiselectCount.textContent = `${count} selected`;
      } else {
        multiselectBar.classList.add("hidden");
        async function handlePickFiles() {
          const res = await api.pickFiles();
          if (res?.ok) {
            showToast(`Added ${res.added.length} file(s)`);
            await loadItems();
          } else if (res?.errors?.length) {
            showToast(res.errors[0]);
          }
        }
        async function handlePickFiles() {
          const res = await api.pickFiles();
          if (res?.ok) {
            showToast(`Added ${res.added.length} file(s)`);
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

        // Event Listeners
        document.getElementById("btn-expand").addEventListener("click", () => void setExpanded(true));
        document.querySelectorAll(".qb-tab").forEach((btn) => {
          btn.addEventListener("click", () => void setExpanded(true, btn.dataset.tab));
          // =========================================================
          // RUBBER SCROLL WHEEL + SMOOTH INERTIA + DIRECTIONAL ARROWS
          // =========================================================
          function getActiveScrollEl() {
            if (state.section === "settings") return settingsScroll;
            if (state.previewItem) return document.getElementById("preview-body");
            return itemsList;
          }
          // =========================================================
          // RUBBER SCROLL WHEEL + SMOOTH INERTIA + DIRECTIONAL ARROWS
          // =========================================================
          function getActiveScrollEl() {
            if (state.section === "settings") return settingsScroll;
            if (state.previewItem) return document.getElementById("preview-body");
            return itemsList;
          }
          // =========================================================
          // RUBBER SCROLL WHEEL + SMOOTH INERTIA + DIRECTIONAL ARROWS
          // =========================================================
          function getActiveScrollEl() {
            if (state.section === "settings") return settingsScroll;
            if (state.previewItem) return document.getElementById("preview-body");
            return itemsList;
          }

          function updateScrollIndicators() {
            const el = getActiveScrollEl();
            if (!el) return;
            const atTop = el.scrollTop <= 2;
            const atBottom = el.scrollTop + el.clientHeight >= el.scrollHeight - 2;
            scrollIndUp.classList.toggle("disabled", atTop);
            scrollIndDown.classList.toggle("disabled", atBottom);
            wheelUpBtn.classList.toggle("disabled", atTop);
            wheelDownBtn.classList.toggle("disabled", atBottom);
          }
          function updateScrollIndicators() {
            const el = getActiveScrollEl();
            if (!el) return;
            const atTop = el.scrollTop <= 2;
            const atBottom = el.scrollTop + el.clientHeight >= el.scrollHeight - 2;
            scrollIndUp.classList.toggle("disabled", atTop);
            scrollIndDown.classList.toggle("disabled", atBottom);
            wheelUpBtn.classList.toggle("disabled", atTop);
            wheelDownBtn.classList.toggle("disabled", atBottom);
          }
          function updateScrollIndicators() {
            const el = getActiveScrollEl();
            if (!el) return;
            const atTop = el.scrollTop <= 2;
            const atBottom = el.scrollTop + el.clientHeight >= el.scrollHeight - 2;
            scrollIndUp.classList.toggle("disabled", atTop);
            scrollIndDown.classList.toggle("disabled", atBottom);
            wheelUpBtn.classList.toggle("disabled", atTop);
            wheelDownBtn.classList.toggle("disabled", atBottom);
          }

          function scrollByDelta(deltaY) {
            const el = getActiveScrollEl();
            if (!el) return;
            el.scrollTop += deltaY;
            state.wheelOffset = (state.wheelOffset + deltaY * 0.35) % 6;
            wheelGrooves.style.setProperty("--wheel-offset", `${state.wheelOffset}px`);
            updateScrollIndicators();
          }
          function scrollByDelta(deltaY) {
            const el = getActiveScrollEl();
            if (!el) return;
            el.scrollTop += deltaY;
            state.wheelOffset = (state.wheelOffset + deltaY * 0.35) % 6;
            wheelGrooves.style.setProperty("--wheel-offset", `${state.wheelOffset}px`);
            updateScrollIndicators();
          }
          function scrollByDelta(deltaY) {
            const el = getActiveScrollEl();
            if (!el) return;
            el.scrollTop += deltaY;
            state.wheelOffset = (state.wheelOffset + deltaY * 0.35) % 6;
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
            scrollByDelta(e.deltaY * 0.55);
          });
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
            scrollByDelta(e.deltaY * 0.55);
          });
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
            scrollByDelta(e.deltaY * 0.55);
          });

          document.getElementById("btn-collapse").addEventListener("click", () => void setExpanded(false));
          document.getElementById("btn-hide").addEventListener("click", () => void api.hide());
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

          document.getElementById("btn-pin-window").addEventListener("click", async (e) => {
            const next = !e.currentTarget.classList.contains("active");
            await api.setAlwaysOnTop(next);
            e.currentTarget.classList.toggle("active", next);
            // =========================================================
            // EDGE-DOCKED BEZEL DRAG (SLIDES ALONG EDGE ONLY)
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
            bezelGrip.addEventListener("pointerup", (e) => {
              if (!bezelDragging) return;
              bezelDragging = false;
              bezelGrip.releasePointerCapture(e.pointerId);
            });
            // =========================================================
            // EDGE-DOCKED BEZEL DRAG (SLIDES ALONG EDGE ONLY)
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
            bezelGrip.addEventListener("pointerup", (e) => {
              if (!bezelDragging) return;
              bezelDragging = false;
              bezelGrip.releasePointerCapture(e.pointerId);
            });
            // =========================================================
            // EDGE-DOCKED BEZEL DRAG (SLIDES ALONG EDGE ONLY)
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
            bezelGrip.addEventListener("pointerup", (e) => {
              if (!bezelDragging) return;
              bezelDragging = false;
              bezelGrip.releasePointerCapture(e.pointerId);
            });

            monitorToggle.addEventListener("click", async () => {
              if (!state.license?.unlocked) return;
              const next = !state.settings?.monitoringEnabled;
              const actual = await api.toggleMonitoring(next);
              state.settings.monitoringEnabled = actual;
              renderShell();
              showToast(actual ? "Clipboard monitoring resumed" : "Clipboard monitoring paused");
              // =========================================================
              // INBOUND DRAG & DROP (FILES / IMAGES / TEXT INTO DEVICE)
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
                // =========================================================
                // INBOUND DRAG & DROP (FILES / IMAGES / TEXT INTO DEVICE)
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
                  // =========================================================
                  // INBOUND DRAG & DROP (FILES / IMAGES / TEXT INTO DEVICE)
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

                    document.querySelectorAll(".tab-btn").forEach((btn) => {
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
                    const droppedText = e.dataTransfer.getData("text/plain");
                    if (droppedText && droppedText.trim()) {
                      const item = await api.addManualText(droppedText, "Drag & Drop");
                      if (item) {
                        showToast("Text saved");
                        await loadItems();
                      }
                    }
                  });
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
                // =========================================================
                // BUTTON & FORM EVENTS
                // =========================================================
                edgeHandle.addEventListener("click", () => void setExpanded(!state.expanded));
                // =========================================================
                // BUTTON & FORM EVENTS
                // =========================================================
                edgeHandle.addEventListener("click", () => void setExpanded(!state.expanded));

                document.querySelectorAll(".phys-btn").forEach((btn) => {
                  btn.addEventListener("click", async () => {
                    state.tab = btn.dataset.tab;
                    state.selectedIds.clear();
                    updateMultiSelectBar();
                    updateTabButtons();
                    await loadItems();
                    state.section = btn.dataset.section;
                    state.isAddingText = false;
                    state.previewItem = null;
                    state.confirmClear = false;
                    renderDevice();
                    if (state.section !== "settings") {
                      await loadItems();
                    }
                  });
                });
                document.querySelectorAll(".phys-btn").forEach((btn) => {
                  btn.addEventListener("click", async () => {
                    state.section = btn.dataset.section;
                    state.isAddingText = false;
                    state.previewItem = null;
                    state.confirmClear = false;
                    renderDevice();
                    if (state.section !== "settings") {
                      await loadItems();
                    }
                  });
                });
                document.querySelectorAll(".phys-btn").forEach((btn) => {
                  btn.addEventListener("click", async () => {
                    state.section = btn.dataset.section;
                    state.isAddingText = false;
                    state.previewItem = null;
                    state.confirmClear = false;
                    renderDevice();
                    if (state.section !== "settings") {
                      await loadItems();
                    }
                  });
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
                  }, 150);
                }, 140);
              });
              let searchTimer = null;
              searchInput.addEventListener("input", () => {
                clearTimeout(searchTimer);
                searchTimer = setTimeout(() => {
                  state.search = searchInput.value;
                  void loadItems();
                }, 140);
              });
              let searchTimer = null;
              searchInput.addEventListener("input", () => {
                clearTimeout(searchTimer);
                searchTimer = setTimeout(() => {
                  state.search = searchInput.value;
                  void loadItems();
                }, 140);
              });

              document.getElementById("btn-sort").addEventListener("click", () => {
                state.sort = state.sort === "newest" ? "oldest" : "newest";
                void loadItems();
                showToast(`Sorted: ${state.sort === "newest" ? "Newest first" : "Oldest first"}`);
                btnAddItem.addEventListener("click", () => {
                  if (state.section === "images") void handlePickImages();
                  else if (state.section === "files") void handlePickFiles();
                  else openManualTextEditor();
                });
                btnAddItem.addEventListener("click", () => {
                  if (state.section === "images") {
                    // Allow picking images or files cleanly
                    void handlePickFiles();
                  } else {
                    openManualTextEditor();
                  }
                });
                btnAddItem.addEventListener("click", () => {
                  if (state.section === "images") {
                    void handlePickFiles();
                  } else {
                    openManualTextEditor();
                  }
                });

                document.getElementById("btn-export").addEventListener("click", async () => {
                  const res = await api.exportBackup();
                  if (res?.ok) showToast("Local backup exported!");
                  document.getElementById("btn-cancel-add-text").addEventListener("click", () => {
                    state.isAddingText = false;
                    renderDevice();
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

                  document.getElementById("btn-clear").addEventListener("click", () => {
                    clearConfirmBar.classList.remove("hidden");
                    document.getElementById("btn-paste-manual").addEventListener("click", async () => {
                      try {
                        const txt = await navigator.clipboard.readText();
                        const ta = document.getElementById("manual-text-input");
                        ta.value = ta.value ? `${ta.value}\n${txt}` : txt;
                      } catch {
                        showToast("Paste failed");
                      }
                    });
                    document.getElementById("btn-cancel-clear").addEventListener("click", () => {
                      clearConfirmBar.classList.add("hidden");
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
                      document.getElementById("btn-confirm-clear").addEventListener("click", async () => {
                        clearConfirmBar.classList.add("hidden");
                        const removed = await api.clearHistory(true);
                        await loadItems();
                        showToast(`Cleared ${removed} unpinned items`);
                      });
                      document.getElementById("btn-close-preview").addEventListener("click", () => {
                        state.previewItem = null;
                        renderDevice();
                      });
                      document.getElementById("btn-close-preview").addEventListener("click", () => {
                        state.previewItem = null;
                        renderDevice();
                      });

                      document.getElementById("btn-copy-multi").addEventListener("click", async () => {
                        const ok = await api.copyMultipleText(Array.from(state.selectedIds));
                        if (ok) {
                          showToast(`Copied ${state.selectedIds.size} entries`);
                          state.selectedIds.clear();
                          updateMultiSelectBar();
                          renderItems();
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
                          loginForm.addEventListener("submit", async (e) => {
                            e.preventDefault();
                            loginError.classList.add("hidden");
                            const btn = document.getElementById("btn-login");
                            btn.disabled = true;
                            btn.textContent = "...";
                            loginForm.addEventListener("submit", async (e) => {
                              e.preventDefault();
                              loginError.classList.add("hidden");
                              const btn = document.getElementById("btn-login");
                              btn.disabled = true;
                              btn.textContent = "...";

                              document.getElementById("btn-clear-multi").addEventListener("click", () => {
                                state.selectedIds.clear();
                                updateMultiSelectBar();
                                renderItems();
                                document.getElementById("btn-close-preview").addEventListener("click", () => {
                                  state.previewItem = null;
                                  renderDevice();
                                });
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

                            document.getElementById("btn-close-lightbox").addEventListener("click", () => {
                              document.getElementById("lightbox").classList.add("hidden");
                            });
                            document.getElementById("btn-reverify").addEventListener("click", async () => {
                              state.license = await api.verifyNow();
                              renderDevice();
                              await loadItems();
                            });
                            document.getElementById("btn-reverify").addEventListener("click", async () => {
                              state.license = await api.verifyNow();
                              renderDevice();
                              await loadItems();
                            });

                            loginForm.addEventListener("submit", async (e) => {
                              e.preventDefault();
                              loginError.classList.add("hidden");
                              const btn = document.getElementById("btn-login");
                              btn.disabled = true;
                              btn.textContent = "Verifying...";
                              btn.textContent = "...";
                              document.getElementById("btn-renew-membership").addEventListener("click", () => {
                                const baseUrl = state.settings?.serverUrl || "https://os-main-blush.vercel.app";
                                void api.openExternal(`${baseUrl}/operator/special-features`);
                              });
                              document.getElementById("btn-renew-membership").addEventListener("click", () => {
                                const baseUrl = state.settings?.serverUrl || "https://os-main-blush.vercel.app";
                                void api.openExternal(`${baseUrl}/operator/special-features`);
                              });

                              try {
                                const res = await api.login({
                                  serverUrl: document.getElementById("login-server").value.trim(),
                                  email: document.getElementById("login-email").value.trim(),
                                  password: document.getElementById("login-password").value,
                                });
                                if (!res.ok) {
                                  loginError.textContent = res.error || "Sign in failed";
                                  loginError.textContent = res.error || "Login failed";
                                  loginError.classList.remove("hidden");
                                  return;
                                } else {
                                  state.license = res.state;
                                  state.settings = await api.getSettings();
                                  renderDevice();
                                  await loadItems();
                                }
                                state.license = res.state;
                                state.settings = await api.getSettings();
                                renderShell();
                                await loadItems();
                              } catch {
                                loginError.textContent = "Print Hub unreachable";
                                loginError.classList.remove("hidden");
                              } finally {
                                btn.disabled = false;
                                btn.textContent = "Sign In & Authorize Device";
                                btn.textContent = "Sign In";
                              }
                            });
                            document.getElementById("btn-signout-locked").addEventListener("click", async () => {
                              state.license = await api.signOut();
                              renderDevice();
                            });
                            document.getElementById("btn-signout-locked").addEventListener("click", async () => {
                              state.license = await api.signOut();
                              renderDevice();
                            });

                            document.getElementById("btn-reverify").addEventListener("click", async () => {
                              state.license = await api.verifyNow();
                              state.settings = await api.getSettings();
                              renderShell();
                              renderDevice();
                              await loadItems();
                            });
                            document.getElementById("btn-accept-consent").addEventListener("click", async () => {
                              const res = await api.grantConsent(true);
                              state.settings.consentGranted = res.consentGranted;
                              state.settings.monitoringEnabled = res.monitoringEnabled;
                              renderDevice();
                              await loadItems();
                            });
                            document.getElementById("btn-accept-consent").addEventListener("click", async () => {
                              const res = await api.grantConsent(true);
                              state.settings.consentGranted = res.consentGranted;
                              state.settings.monitoringEnabled = res.monitoringEnabled;
                              renderDevice();
                              await loadItems();
                            });

                            document.getElementById("btn-signout").addEventListener("click", async () => {
                              state.license = await api.signOut();
                              renderShell();
                              document.getElementById("btn-renew-membership").addEventListener("click", () => {
                                const baseUrl = state.settings?.serverUrl || "http://localhost:8080";
                                void api.openExternal(`${baseUrl}/operator/special-features`);
                              });
                              // IPC Listeners
                              api.onLicenseChanged((nextLicense) => {
                                state.license = nextLicense;
                                renderDevice();
                                if (nextLicense.unlocked) void loadItems();
                              });
                              // IPC Listeners
                              api.onLicenseChanged((nextLicense) => {
                                state.license = nextLicense;
                                renderDevice();
                                if (nextLicense.unlocked) void loadItems();
                              });

                              document.getElementById("btn-signout-locked").addEventListener("click", async () => {
                                state.license = await api.signOut();
                                renderShell();
                                renderDevice();
                              });
                              api.onItemCaptured(() => {
                                if (state.expanded && state.section !== "settings") {
                                  void loadItems();
                                }
                              });
                              api.onItemCaptured(() => {
                                if (state.expanded && state.section !== "settings") {
                                  void loadItems();
                                }
                              });

                              document.getElementById("btn-accept-consent").addEventListener("click", async () => {
                                const res = await api.grantConsent(true);
                                state.settings.consentGranted = res.consentGranted;
                                state.settings.monitoringEnabled = res.monitoringEnabled;
                                renderShell();
                                renderDevice();
                                await loadItems();
                              });
                              api.onSensitiveSkipped((src) => {
                                showToast(`Skipped secret from ${src}`);
                              });
                              api.onSensitiveSkipped((src) => {
                                showToast(`Skipped secret from ${src}`);
                              });

                              // Live IPC listeners
                              api.onLicenseChanged(async (nextLicense) => {
                                // IPC Listeners
                                api.onLicenseChanged((nextLicense) => {
                                  state.license = nextLicense;
                                  state.settings = await api.getSettings();
                                  renderShell();
                                  if (nextLicense.unlocked) await loadItems();
                                  renderDevice();
                                  if (nextLicense.unlocked) void loadItems();
                                });
                                api.onExpandedSync((expanded) => {
                                  void setExpanded(expanded, true);
                                });
                                api.onExpandedSync((expanded) => {
                                  void setExpanded(expanded, true);
                                });

                                api.onItemCaptured(() => {
                                  void loadItems();
                                  if (state.expanded && state.section !== "settings") {
                                    void loadItems();
                                  }
                                });
                                api.onEdgeSync((edge) => {
                                  if (state.settings) {
                                    state.settings.dockEdge = edge;
                                    applyThemeAndEdge();
                                  }
                                });
                                api.onEdgeSync((edge) => {
                                  if (state.settings) {
                                    state.settings.dockEdge = edge;
                                    applyThemeAndEdge();
                                  }
                                });

                                api.onSensitiveSkipped((src) => {
                                  showToast(`Skipped sensitive content from ${src}`);
                                  showToast(`Skipped secret from ${src}`);
                                });
                                api.onSystemThemeChanged((isDark) => {
                                  if (state.settings) {
                                    state.settings.systemDark = isDark;
                                    applyThemeAndEdge();
                                  }
                                });
                                api.onSystemThemeChanged((isDark) => {
                                  if (state.settings) {
                                    state.settings.systemDark = isDark;
                                    applyThemeAndEdge();
                                  }
                                });

                                // Boot
                                api.onExpandedSync((expanded) => {
                                  void setExpanded(expanded, true);
                                });
                                api.onUpdateProgress((prog) => {
                                  state.updateProgress = prog?.percent || 0;
                                  if (state.section === "settings" && state.updateDownloading) {
                                    const fill = settingsScroll.querySelector(".progress-fill");
                                    if (fill) fill.style.width = `${state.updateProgress}%`;
                                  }
                                });
                                api.onUpdateProgress((prog) => {
                                  state.updateProgress = prog?.percent || 0;
                                  if (state.section === "settings" && state.updateDownloading) {
                                    const fill = settingsScroll.querySelector(".progress-fill");
                                    if (fill) fill.style.width = `${state.updateProgress}%`;
                                  }
                                });

                                api.onEdgeSync((edge) => {
                                  if (state.settings) {
                                    state.settings.dockEdge = edge;
                                    applyThemeAndEdge();
                                  }
                                });
                                // Bootstrap
                                (async function init() {
                                  state.settings = await api.getSettings();
                                  state.license = await api.getLicenseState();
                                  state.expanded = Boolean(state.settings?.isExpanded);
                                  document.getElementById("login-server").value =
                                    state.settings?.serverUrl || "https://os-main-blush.vercel.app";
                                  // Bootstrap
                                  (async function init() {
                                    state.settings = await api.getSettings();
                                    state.license = await api.getLicenseState();
                                    state.expanded = Boolean(state.settings?.isExpanded);
                                    document.getElementById("login-server").value =
                                      state.settings?.serverUrl || "https://os-main-blush.vercel.app";

                                    api.onUpdateProgress((prog) => {
                                      state.updateProgress = prog?.percent || 0;
                                      if (state.section === "settings" && state.updateDownloading) {
                                        const fill = settingsScroll.querySelector(".progress-fill");
                                        if (fill) fill.style.width = `${state.updateProgress}%`;
                                      }
                                    });

                                    // Bootstrap
                                    (async function init() {
                                      state.settings = await api.getSettings();
                                      state.license = await api.getLicenseState();
                                      state.settings = await api.getSettings();
                                      state.expanded = Boolean(state.settings?.isExpanded);
                                      renderShell();
                                      updateTabButtons();
                                      if (state.expanded) await loadItems();
                                      document.getElementById("login-server").value =
                                        state.settings?.serverUrl || "http://localhost:8080";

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
