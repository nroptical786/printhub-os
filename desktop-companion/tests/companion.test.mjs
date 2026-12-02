import { test, describe, before, after } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import os from "node:os";
import { createRequire } from "node:module";

const require = createRequire(import.meta.url);
const { ClipboardDatabase } = require("../src/main/database.js");
const {
  ClipboardEngine,
  isSensitiveContent,
  formatSourceApp,
} = require("../src/main/clipboard-engine.js");
const { LicenseManager } = require("../src/main/license-manager.js");
const { AppUpdater, compareVersions, isTrustedUpdateUrl } = require("../src/main/updater.js");
const {
  parseWindowsPrintersJson,
  parseMacLpstat,
  mapWindowsPrinterStatus,
} = require("../src/main/printer-engine.js");
const {
  SIZE_PRESETS,
  clampDimensions,
  computeWindowBounds,
  findNearestEdge,
  isAllowedCorsOrigin,
  resolveDisplayWorkArea,
} = require("../src/main/layout-math.js");
const http = require("node:http");

const TEST_BASE_DIR = path.join(os.tmpdir(), `printhub-companion-test-${Date.now()}`);

describe("Print Hub Floating Clipboard Companion — Core Engine & Storage", () => {
  let db;

  before(async () => {
    db = new ClipboardDatabase(TEST_BASE_DIR);
    await db.init();
  });

  after(() => {
    fs.rmSync(TEST_BASE_DIR, { recursive: true, force: true });
  });

  test("SQLite migrations & PRAGMA integrity_check pass", () => {
    assert.equal(db.integrityCheck(), true);
    const stats = db.getStorageStats();
    assert.equal(stats.totalCount, 0);
  });

  test("Copy, Images, and Combined Pinned persistence & unpin behavior", () => {
    const textItem = db.insertItem({
      type: "text",
      content: "Aadhaar Application #99887766",
      preview: "Aadhaar Application #99887766",
      byteSize: 29,
      contentHash: "hash-text-1",
      sourceApp: "Notepad",
    });

    const imgPath = path.join(db.imagesDir, "sample.png");
    fs.writeFileSync(imgPath, Buffer.from([137, 80, 78, 71]));
    const imgItem = db.insertItem({
      type: "image",
      preview: "100x100 PNG",
      imagePath: imgPath,
      thumbnailPath: imgPath,
      width: 100,
      height: 100,
      byteSize: 4,
      contentHash: "hash-img-1",
      sourceApp: "Google Chrome",
    });

    // Pin both text and image
    db.togglePin(textItem.id);
    db.togglePin(imgItem.id);

    const pinned = db.listItems({ category: "pinned" });
    assert.equal(pinned.length, 2);
    assert.ok(pinned.some((i) => i.type === "text"));
    assert.ok(pinned.some((i) => i.type === "image"));

    // Unpinning must NOT delete the original item from Copy
    db.togglePin(textItem.id);
    const pinnedAfter = db.listItems({ category: "pinned" });
    assert.equal(pinnedAfter.length, 1);
    const copyItems = db.listItems({ category: "copy" });
    assert.equal(copyItems.length, 1);

    // Clear unpinned history keeps pinned image safe!
    const removed = db.clearHistory({ keepPinned: true });
    assert.equal(removed, 1);
    assert.equal(db.listItems({ category: "copy" }).length, 0);
    assert.equal(db.listItems({ category: "pinned" }).length, 1);
  });

  test("Search filters across content and source app", () => {
    db.insertItem({
      type: "text",
      content: "Telangana Dharani Survey No 45/A",
      preview: "Telangana Dharani Survey No 45/A",
      byteSize: 32,
      contentHash: "hash-dharani",
      sourceApp: "Microsoft Word",
    });

    const res = db.listItems({ category: "copy", search: "dharani" });
    assert.equal(res.length, 1);
    assert.equal(res[0].sourceApp, "Microsoft Word");
  });

  test("Sensitive content exclusion heuristics block tokens, private keys, and password managers", () => {
    assert.equal(isSensitiveContent("any-pass-123", "KeePassXC.exe"), true);
    assert.equal(isSensitiveContent("any-pass-123", "bitwarden.exe"), true);
    assert.equal(isSensitiveContent("-----BEGIN RSA PRIVATE KEY-----\nMIIE..."), true);
    assert.equal(isSensitiveContent("eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiIxMjM0NTY3ODkwIn0.SflKxwRJSMeKKF2QT4fwpMeJf36POk6yJV_adQssw5c"), true);
    assert.equal(isSensitiveContent("Bearer abcdef1234567890abcdef1234567890"), true);
    assert.equal(isSensitiveContent("password=MySuperSecretValue123"), true);

    // Normal text from Notepad/Chrome is allowed
    assert.equal(isSensitiveContent("Customer Name: Ramesh Kumar, A4 5 copies B&W", "notepad.exe"), false);
    assert.equal(formatSourceApp("WINWORD.EXE"), "Microsoft Word");
  });

  test("ClipboardEngine blocks capture when unauthorized, paused, or lacking consent, and deduplicates", async () => {
    let currentClipText = "First copied text";
    const mockClipboard = {
      readText: () => currentClipText,
      readImage: () => ({ isEmpty: () => true }),
    };

    const captured = [];
    const engine = new ClipboardEngine({
      db,
      clipboard: mockClipboard,
      nativeImage: null,
      watcherExePath: null,
      onItemCaptured: (item) => captured.push(item),
    });

    // 1. Unauthorized -> must not capture
    await engine.handleClipboardUpdate("notepad.exe", "Untitled - Notepad");
    assert.equal(captured.length, 0);

    // 2. Authorized but no consent -> must not start
    engine.setAuthorized(true);
    assert.equal(engine.start(), false);

    // 3. Consent granted -> captures once, deduplicates repeat notification
    db.setSetting("consentGranted", true);
    assert.equal(engine.start(), true);
    await engine.handleClipboardUpdate("notepad.exe", "Untitled - Notepad");
    await engine.handleClipboardUpdate("notepad.exe", "Untitled - Notepad");
    assert.equal(captured.length, 1);

    // 4. Pause -> must not capture new text
    engine.pause();
    currentClipText = "Second copied text while paused";
    await engine.handleClipboardUpdate("chrome.exe", "Aadhaar");
    assert.equal(captured.length, 1);
  });

  test("Manual Add Text (Hindi/Unicode multiline), Add File, and Image validation", () => {
    const engine = new ClipboardEngine({
      db,
      clipboard: null,
      nativeImage: null,
      watcherExePath: null,
    });
    engine.setAuthorized(true);

    const hindiText = "नमस्ते प्रिंट हब\nLine 2: ग्राहक विवरण";
    const manual = engine.addManualText(hindiText, "Manual Entry");
    assert.ok(manual);
    assert.equal(manual.content, hindiText);
    assert.equal(db.listItems({ category: "copy", search: "प्रिंट" }).length, 1);

    // Add file
    const samplePdf = path.join(TEST_BASE_DIR, "application-form.pdf");
    fs.writeFileSync(samplePdf, "%PDF-1.4\n1 0 obj\n<<>>\nendobj\n");
    const fileRes = engine.addFileFromPath(samplePdf, "File Import");
    assert.equal(fileRes.ok, true);
    assert.equal(fileRes.item.type, "file");
    assert.equal(fileRes.item.fileName, "application-form.pdf");
    assert.equal(db.listItems({ category: "files", search: "application-form" }).length, 1);

    // Pin file and verify combined Pinned
    db.togglePin(fileRes.item.id);
    const pinned = db.listItems({ category: "pinned" });
    assert.ok(pinned.some((i) => i.type === "file" && i.fileName === "application-form.pdf"));

    // Reject unsupported image extension
    const badImg = engine.addImageFromFile(samplePdf, "Manual Import");
    assert.equal(badImg.ok, false);
  });

  test("AppUpdater semver comparison and HTTPS trust enforcement", () => {
    assert.equal(compareVersions("1.0.1", "1.0.0"), 1);
    assert.equal(compareVersions("1.0.0", "1.0.0"), 0);
    assert.equal(compareVersions("1.0.0", "1.2.0"), -1);

    assert.equal(isTrustedUpdateUrl("https://printhub.example/api/companion/release"), true);
    assert.equal(isTrustedUpdateUrl("http://localhost:8080/api/companion/release"), true);
    assert.equal(isTrustedUpdateUrl("http://evil-update.example/setup.exe"), false);
  });

  test("AppUpdater interrupted update recovery marker lifecycle", () => {
    const stateDir = path.join(TEST_BASE_DIR, "updater-state");
    const updater = new AppUpdater({
      currentVersion: "1.0.0",
      tempDir: stateDir,
      stateDir,
    });
    updater.lastRelease = { latestVersion: "1.1.0" };
    updater.writeRecoveryMarker("C:\\Temp\\PrintHub-Setup-1.1.0.exe");

    // Same older version restarted -> interrupted update detected
    const rec = updater.checkRecoveryState();
    assert.equal(rec.recovered, true);
    assert.equal(rec.failedTargetVersion, "1.1.0");

    // Upgraded version clears pending marker cleanly
    const upgraded = new AppUpdater({
      currentVersion: "1.1.0",
      tempDir: stateDir,
      stateDir,
    });
    const postUpgrade = upgraded.checkRecoveryState();
    assert.equal(postUpgrade.recovered, false);
    assert.equal(postUpgrade.updatedTo, "1.1.0");
    assert.equal(fs.existsSync(path.join(stateDir, "pending-update.json")), false);

    // clearRecoveryMarker removes lingering marker
    updater.writeRecoveryMarker("C:\\Temp\\Setup.exe");
    updater.clearRecoveryMarker();
    assert.equal(updater.checkRecoveryState(), null);
  });

  test("PrinterEngine Windows JSON & macOS lpstat parsing and status mapping", () => {
    assert.deepEqual(mapWindowsPrinterStatus(3, false, 0), {
      status: "idle",
      statusLabel: "Connected · Ready",
      connected: true,
    });
    assert.deepEqual(mapWindowsPrinterStatus(4, false, 0), {
      status: "printing",
      statusLabel: "Printing",
      connected: true,
    });
    assert.deepEqual(mapWindowsPrinterStatus(3, true, 0), {
      status: "offline",
      statusLabel: "Disconnected / Offline",
      connected: false,
    });
    assert.deepEqual(mapWindowsPrinterStatus(7, false, 0), {
      status: "offline",
      statusLabel: "Offline",
      connected: false,
    });

    const winRaw = JSON.stringify([
      {
        Name: "Canon G3010 Series",
        DriverName: "Canon Inkjet",
        PortName: "USB001",
        Default: true,
        WorkOffline: false,
        PrinterStatus: 3,
        DetectedErrorState: 0,
        Color: true,
        Duplex: true,
      },
      {
        Name: "HP LaserJet 1020",
        DriverName: "HP LaserJet",
        PortName: "USB002",
        Default: false,
        WorkOffline: true,
        PrinterStatus: 3,
        DetectedErrorState: 0,
        Color: false,
        Duplex: false,
      },
    ]);
    const parsedWin = parseWindowsPrintersJson(winRaw);
    assert.equal(parsedWin.length, 2);
    assert.equal(parsedWin[0].name, "Canon G3010 Series");
    assert.equal(parsedWin[0].isDefault, true);
    assert.equal(parsedWin[0].connected, true);
    assert.equal(parsedWin[0].capabilities.color, true);
    assert.equal(parsedWin[0].capabilities.duplex, true);
    assert.equal(parsedWin[1].connected, false);
    assert.equal(parsedWin[1].capabilities.color, false);

    const macOut = [
      "printer Epson_L3150 is idle.  enabled since Mon Dec 01",
      "printer Brother_HL is disabled since Tue Nov 25",
      "system default destination: Epson_L3150",
    ].join("\n");
    const parsedMac = parseMacLpstat(macOut);
    assert.equal(parsedMac.length, 2);
    assert.equal(parsedMac[0].name, "Epson_L3150");
    assert.equal(parsedMac[0].isDefault, true);
    assert.equal(parsedMac[0].connected, true);
    assert.equal(parsedMac[1].name, "Brother_HL");
    assert.equal(parsedMac[1].connected, false);
  });

  test("LayoutMath 4-edge bounds, multi-monitor, pill-anchored settings, and CORS security", () => {
    const mon2 = { x: 1920, y: 40, width: 2560, height: 1360 };
    const anchor = { refX: 2500, refY: 500, centerX: 2500, centerY: 500 };

    const leftBounds = computeWindowBounds({
      edge: "left",
      expanded: true,
      settingsMode: false,
      deviceSize: SIZE_PRESETS.medium.vertical,
      workArea: mon2,
      anchor,
    });
    assert.equal(leftBounds.x, 1920);
    assert.ok(leftBounds.y >= mon2.y && leftBounds.y + leftBounds.height <= mon2.y + mon2.height);

    const rightBounds = computeWindowBounds({
      edge: "right",
      expanded: true,
      settingsMode: false,
      deviceSize: SIZE_PRESETS.medium.vertical,
      workArea: mon2,
      anchor,
    });
    assert.equal(rightBounds.x + rightBounds.width, mon2.x + mon2.width);

    const topBounds = computeWindowBounds({
      edge: "top",
      expanded: true,
      settingsMode: false,
      deviceSize: SIZE_PRESETS.medium.horizontal,
      workArea: mon2,
      anchor,
    });
    assert.equal(topBounds.y, 40);

    const bottomBounds = computeWindowBounds({
      edge: "bottom",
      expanded: true,
      settingsMode: false,
      deviceSize: SIZE_PRESETS.medium.horizontal,
      workArea: mon2,
      anchor,
    });
    assert.equal(bottomBounds.y + bottomBounds.height, mon2.y + mon2.height);

    // Pill-anchored Settings opens near anchor and collapses back to exact same anchor Y
    const setBounds = computeWindowBounds({
      edge: "left",
      expanded: true,
      settingsMode: true,
      deviceSize: SIZE_PRESETS.medium.vertical,
      workArea: mon2,
      anchor,
    });
    assert.equal(setBounds.x, 1920);
    assert.ok(Math.abs(setBounds.y + setBounds.height / 2 - anchor.centerY) <= 1);

    const collapsedBack = computeWindowBounds({
      edge: "left",
      expanded: false,
      settingsMode: false,
      workArea: mon2,
      anchor,
    });
    assert.equal(collapsedBack.x, 1920);
    assert.ok(Math.abs(collapsedBack.y + collapsedBack.height / 2 - anchor.centerY) <= 1);

    // Clamp dimensions and nearest edge detection
    const clamped = clampDimensions("top", 50, 9999, mon2);
    assert.equal(clamped.width, 250);
    assert.equal(clamped.height, Math.round(mon2.height * 0.85));
    assert.equal(findNearestEdge({ x: 4400, y: 500, width: 80, height: 100, workArea: mon2 }), "right");
    assert.equal(findNearestEdge({ x: 2500, y: 1320, width: 100, height: 70, workArea: mon2 }), "bottom");

    // CORS security
    assert.equal(isAllowedCorsOrigin("http://localhost:8080"), true);
    assert.equal(isAllowedCorsOrigin("https://os-main-blush.vercel.app"), true);
    assert.equal(isAllowedCorsOrigin("https://evil-site.example"), false);
  });

  test("AppUpdater rejects invalid PE MZ header and SHA-256 mismatch", async () => {
    const tmpDir = path.join(TEST_BASE_DIR, "updater-dl");
    fs.mkdirSync(tmpDir, { recursive: true });
    let servePayload = Buffer.from("NOT_AN_EXE_PAYLOAD");
    const srv = http.createServer((_req, res) => {
      res.writeHead(200, { "Content-Type": "application/octet-stream", "Content-Length": servePayload.length });
      res.end(servePayload);
    });
    await new Promise((r) => srv.listen(0, "127.0.0.1", r));
    const port = srv.address().port;

    try {
      const updater = new AppUpdater({ currentVersion: "1.0.0", tempDir: tmpDir, stateDir: tmpDir });
      updater.lastRelease = {
        updateAvailable: true,
        latestVersion: "1.2.0",
        downloadUrl: `http://127.0.0.1:${port}/Setup.exe`,
        sha256: "",
      };
      const badMz = await updater.downloadUpdate();
      assert.equal(badMz.ok, false);
      assert.match(badMz.error, /not a valid Windows executable/i);

      // Valid MZ header but wrong SHA-256 -> rejected
      servePayload = Buffer.from("MZ_FAKE_INSTALLER_DATA");
      updater.lastRelease.sha256 = "0".repeat(64);
      const badHash = await updater.downloadUpdate();
      assert.equal(badHash.ok, false);
      assert.match(badHash.error, /SHA-256/i);
    } finally {
      srv.close();
    }
  });

  test("Multi-monitor displayId resolution & fallback when monitor disconnects", () => {
    const d1 = { id: 101, workArea: { x: 0, y: 0, width: 1920, height: 1040 } };
    const d2 = { id: 202, workArea: { x: 1920, y: 0, width: 2560, height: 1400 } };

    // Both monitors connected -> resolves exact displayId 202
    const wa2 = resolveDisplayWorkArea({
      anchor: { displayId: 202, refX: 2500, refY: 500 },
      displays: [d1, d2],
      primaryWorkArea: d1.workArea,
    });
    assert.deepEqual(wa2, d2.workArea);

    // Monitor 202 disconnected -> falls back safely to d1
    const waFallback = resolveDisplayWorkArea({
      anchor: { displayId: 202, refX: 2500, refY: 500 },
      displays: [d1],
      primaryWorkArea: d1.workArea,
    });
    assert.deepEqual(waFallback, d1.workArea);
  });

  test("UI single-column control order (Settings -> Copy -> Images -> Pins) & no 2x2 grid", () => {
    const html = fs.readFileSync(path.join(process.cwd(), "src", "renderer", "index.html"), "utf8");
    const css = fs.readFileSync(path.join(process.cwd(), "src", "renderer", "styles.css"), "utf8");

    const order = ["settings", "copy", "images", "pinned"].map((sec) =>
      html.indexOf(`data-section="${sec}"`),
    );
    assert.ok(order.every((idx) => idx !== -1));
    assert.ok(order[0] < order[1] && order[1] < order[2] && order[2] < order[3]);

    // Ensure 2-column grid rule on .strip-buttons does not exist
    assert.equal(css.includes("grid-template-columns: repeat(2, 24px)"), false);
  });

  test("Release version consistency: no stale 1.0.0 in website portal, release API, or companion UI", () => {
    const pkg = JSON.parse(fs.readFileSync(path.join(process.cwd(), "package.json"), "utf8"));
    const expectedVer = pkg.version;

    const lmSrc = fs.readFileSync(path.join(process.cwd(), "src", "main", "license-manager.js"), "utf8");
    const upSrc = fs.readFileSync(path.join(process.cwd(), "src", "main", "updater.js"), "utf8");
    const appSrc = fs.readFileSync(path.join(process.cwd(), "src", "renderer", "app.js"), "utf8");
    assert.ok(lmSrc.includes(`appVersion = "${expectedVer}"`));
    assert.ok(upSrc.includes(`currentVersion || "${expectedVer}"`));
    assert.ok(appSrc.includes(`s.appVersion || "${expectedVer}"`));

    const portalPath = path.resolve(process.cwd(), "..", "os-main", "src", "components", "clipboard", "FloatingClipboardPortal.tsx");
    const releaseApiPath = path.resolve(process.cwd(), "..", "os-main", "src", "routes", "api", "companion", "release.ts");
    const portalSrc = fs.readFileSync(portalPath, "utf8");
    const releaseApiSrc = fs.readFileSync(releaseApiPath, "utf8");

    assert.equal(portalSrc.includes("1.0.0"), false);
    assert.equal(portalSrc.includes("PrintHub-Companion-Setup-1.0.0.exe"), false);
    assert.ok(portalSrc.includes("/api/companion/release"));
    assert.equal(releaseApiSrc.includes("PrintHub-Companion-Setup-1.0.0.exe"), false);
    assert.ok(releaseApiSrc.includes("no-store"));
  });
});

describe("Print Hub Server-Authoritative Licensing & Device Limits", () => {
  const SERVER_URL = "http://localhost:8080";
  const TEST_VAULT_DIR = path.join(os.tmpdir(), `printhub-vault-test-${Date.now()}`);
  let serverAvailable = false;

  before(async () => {
    try {
      const res = await fetch(`${SERVER_URL}/api/companion/devices?userId=demo-operator-01`);
      serverAvailable = res.ok;
    } catch {
      serverAvailable = false;
    }
    fs.mkdirSync(TEST_VAULT_DIR, { recursive: true });
  });

  after(() => {
    fs.rmSync(TEST_VAULT_DIR, { recursive: true, force: true });
  });

  test("End-to-end license login, verify, refresh, expiry lock, renewal restore, and device revocation", async (t) => {
    if (!serverAvailable) {
      t.skip("Local Print Hub server on :8080 not reachable");
      return;
    }

    const db = new ClipboardDatabase(TEST_VAULT_DIR);
    await db.init();
    const lm = new LicenseManager({
      baseDir: TEST_VAULT_DIR,
      db,
      safeStorage: null,
      onStateChange: () => {},
    });

    // 1. Invalid password fails
    const bad = await lm.login("shopadmin@shopos.demo", "WrongPass", SERVER_URL);
    assert.equal(bad.ok, false);

    // 2. Valid login unlocks active membership
    const good = await lm.login("shopadmin@shopos.demo", "Shop@123", SERVER_URL);
    assert.equal(good.ok, true);
    assert.equal(lm.state.unlocked, true);

    // 3. Server transitions membership to expired -> verify locks companion
    await fetch(`${SERVER_URL}/api/companion/membership`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ userId: "demo-operator-01", status: "expired" }),
    });
    await lm.verifyOrRefresh();
    assert.equal(lm.state.unlocked, false);

    // 4. Server transitions membership to cancelled_active (future date) -> unlocks until expiry
    await fetch(`${SERVER_URL}/api/companion/membership`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        userId: "demo-operator-01",
        status: "cancelled_active",
        periodEndsAt: new Date(Date.now() + 86400 * 1000).toISOString(),
      }),
    });
    await lm.verifyOrRefresh();
    assert.equal(lm.state.unlocked, true);

    // 5. Revoke device -> verify locks companion
    const deviceId = lm.getOrCreateDeviceId();
    await fetch(`${SERVER_URL}/api/companion/revoke`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ userId: "demo-operator-01", deviceId }),
    });
    await lm.verifyOrRefresh();
    assert.equal(lm.state.unlocked, false);

    // Restore active membership for clean state
    await fetch(`${SERVER_URL}/api/companion/membership`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        userId: "demo-operator-01",
        planTier: "growth",
        status: "active",
        periodEndsAt: new Date(Date.now() + 30 * 86400 * 1000).toISOString(),
      }),
    });
    lm.stopPeriodicCheck();
  });
});
