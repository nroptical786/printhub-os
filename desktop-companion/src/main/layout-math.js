const SIZE_PRESETS = {
  small: {
    vertical: { width: 150, height: 266 },
    horizontal: { width: 280, height: 164 },
  },
  medium: {
    vertical: { width: 172, height: 326 },
    horizontal: { width: 360, height: 196 },
  },
  large: {
    vertical: { width: 222, height: 416 },
    horizontal: { width: 456, height: 244 },
  },
};

const SETTINGS_PANEL_SIZE = { width: 356, height: 520 };
const HANDLE_SPACE = 26;
const SHADOW_PAD = 12;
const COLLAPSED_VERTICAL_SIZE = { width: 32, height: 76 };
const COLLAPSED_HORIZONTAL_SIZE = { width: 76, height: 32 };

function isHorizontalEdge(edge) {
  return edge === "top" || edge === "bottom";
}

function clampDimensions(edge, width, height, workArea) {
  const horiz = isHorizontalEdge(edge);
  const wa = workArea || { x: 0, y: 0, width: 1920, height: 1080 };
  const minW = horiz ? 250 : 140;
  const minH = horiz ? 148 : 240;
  const maxW = Math.max(minW, Math.round(wa.width * 0.85));
  const maxH = Math.max(minH, Math.round(wa.height * 0.85));
  const fallback = horiz ? SIZE_PRESETS.medium.horizontal : SIZE_PRESETS.medium.vertical;

  return {
    width: Math.max(minW, Math.min(Math.round(Number(width) || fallback.width), maxW)),
    height: Math.max(minH, Math.min(Math.round(Number(height) || fallback.height), maxH)),
  };
}

function getWindowSize({ edge, expanded, settingsMode = false, deviceSize, workArea }) {
  if (!expanded) {
    return isHorizontalEdge(edge) ? { ...COLLAPSED_HORIZONTAL_SIZE } : { ...COLLAPSED_VERTICAL_SIZE };
  }
  const wa = workArea || { x: 0, y: 0, width: 1920, height: 1080 };
  if (settingsMode) {
    const targetW = Math.min(SETTINGS_PANEL_SIZE.width, Math.max(260, wa.width - 28));
    const targetH = Math.min(SETTINGS_PANEL_SIZE.height, Math.max(320, wa.height - 28));
    return isHorizontalEdge(edge)
      ? { width: targetW + SHADOW_PAD, height: targetH + HANDLE_SPACE + SHADOW_PAD }
      : { width: targetW + HANDLE_SPACE + SHADOW_PAD, height: targetH + SHADOW_PAD };
  }
  const dev = clampDimensions(edge, deviceSize?.width, deviceSize?.height, wa);
  return isHorizontalEdge(edge)
    ? { width: dev.width + SHADOW_PAD, height: dev.height + HANDLE_SPACE + SHADOW_PAD }
    : { width: dev.width + HANDLE_SPACE + SHADOW_PAD, height: dev.height + SHADOW_PAD };
}

function computeWindowBounds({ edge, expanded, settingsMode = false, deviceSize, workArea, anchor }) {
  const wa = workArea || { x: 0, y: 0, width: 1920, height: 1080 };
  const size = getWindowSize({ edge, expanded, settingsMode, deviceSize, workArea: wa });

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

function findNearestEdge({ x, y, width, height, workArea }) {
  const wa = workArea || { x: 0, y: 0, width: 1920, height: 1080 };
  const distances = [
    { edge: "left", d: Math.abs(x - wa.x) },
    { edge: "right", d: Math.abs(wa.x + wa.width - (x + width)) },
    { edge: "top", d: Math.abs(y - wa.y) },
    { edge: "bottom", d: Math.abs(wa.y + wa.height - (y + height)) },
  ].sort((a, b) => a.d - b.d);
  return distances[0].edge;
}

function isAllowedCorsOrigin(origin, configuredServerUrl) {
  if (!origin) return true; // Non-browser / loopback CLI or Electron renderer without Origin header
  try {
    const u = new URL(origin);
    if (
      (u.protocol === "http:" || u.protocol === "https:") &&
      (u.hostname === "localhost" || u.hostname === "127.0.0.1")
    ) {
      return true;
    }
    if (u.protocol === "https:") {
      if (u.hostname === "os-main-blush.vercel.app") return true;
      if (u.hostname.endsWith(".vercel.app") && u.hostname.includes("os-main")) return true;
      if (configuredServerUrl) {
        try {
          const cfg = new URL(configuredServerUrl);
          if (u.origin === cfg.origin) return true;
        } catch {}
      }
    }
  } catch {
    return false;
  }
  return false;
}

function resolveDisplayWorkArea({ anchor, displays, primaryWorkArea }) {
  const fallback = primaryWorkArea || { x: 0, y: 0, width: 1920, height: 1080 };
  const list = Array.isArray(displays) ? displays : [];
  if (anchor && anchor.displayId !== undefined && anchor.displayId !== null) {
    const exact = list.find((d) => d && d.id === anchor.displayId && d.workArea);
    if (exact) return exact.workArea;
  }
  if (anchor && Number.isFinite(anchor.refX) && Number.isFinite(anchor.refY) && list.length > 0) {
    let best = null;
    let bestDist = Infinity;
    for (const d of list) {
      if (!d?.workArea) continue;
      const wa = d.workArea;
      const cx = wa.x + wa.width / 2;
      const cy = wa.y + wa.height / 2;
      const dist = Math.hypot(anchor.refX - cx, anchor.refY - cy);
      if (dist < bestDist) {
        bestDist = dist;
        best = wa;
      }
    }
    if (best) return best;
  }
  return fallback;
}

module.exports = {
  SIZE_PRESETS,
  SETTINGS_PANEL_SIZE,
  HANDLE_SPACE,
  SHADOW_PAD,
  COLLAPSED_VERTICAL_SIZE,
  COLLAPSED_HORIZONTAL_SIZE,
  isHorizontalEdge,
  clampDimensions,
  getWindowSize,
  computeWindowBounds,
  findNearestEdge,
  isAllowedCorsOrigin,
  resolveDisplayWorkArea,
};
