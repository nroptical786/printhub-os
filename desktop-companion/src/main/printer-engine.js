const { execFile } = require("node:child_process");

function mapWindowsPrinterStatus(printerStatus, workOffline, detectedErrorState) {
  if (workOffline) return { status: "offline", statusLabel: "Disconnected / Offline", connected: false };
  // Win32_Printer / MSFT_Printer PrinterStatus codes:
  // 1=Other, 2=Unknown, 3=Idle, 4=Printing, 5=Warmup, 6=Stopped, 7=Offline
  const st = Number(printerStatus);
  const err = Number(detectedErrorState || 0);
  if (st === 7) return { status: "offline", statusLabel: "Offline", connected: false };
  if (st === 4) return { status: "printing", statusLabel: "Printing", connected: true };
  if (st === 6 || err > 2) return { status: "error", statusLabel: "Attention Needed", connected: true };
  return { status: "idle", statusLabel: "Connected · Ready", connected: true };
}

function parseWindowsPrintersJson(rawOutput) {
  const trimmed = String(rawOutput || "").trim();
  if (!trimmed) return [];
  let parsed;
  try {
    parsed = JSON.parse(trimmed);
  } catch {
    return [];
  }
  const rows = Array.isArray(parsed) ? parsed : [parsed];
  const now = new Date().toISOString();

  return rows
    .filter((r) => r && r.Name)
    .map((r) => {
      const { status, statusLabel, connected } = mapWindowsPrinterStatus(
        r.PrinterStatus,
        Boolean(r.WorkOffline),
        r.DetectedErrorState,
      );
      const supportsColor =
        typeof r.Color === "boolean"
          ? r.Color
          : /(color|colour|inkjet|pixma|ecotank|deskjet|officejet|laserjet.*color|c\d{3,4})/i.test(
              `${r.Name} ${r.DriverName || ""}`,
            );
      return {
        id: `win-${String(r.Name).toLowerCase().replace(/[^a-z0-9]+/g, "-")}`,
        name: String(r.Name),
        model: String(r.DriverName || r.Name),
        portName: String(r.PortName || ""),
        isDefault: Boolean(r.Default),
        connected,
        status,
        statusLabel,
        supportsColor,
        capabilities: {
          color: typeof r.Color === "boolean" ? r.Color : null,
          duplex: typeof r.Duplex === "boolean" ? r.Duplex : null,
        },
        detectedAt: now,
      };
    });
}

function parseMacLpstat(stdout) {
  const lines = String(stdout || "").split(/\r?\n/);
  const now = new Date().toISOString();
  let defaultName = "";
  const printers = [];

  for (const line of lines) {
    const defMatch = line.match(/system default destination:\s*(.+)/i);
    if (defMatch) {
      defaultName = defMatch[1].trim();
      continue;
    }
    const pMatch = line.match(/^printer\s+(\S+)\s+(is\s+idle|now\s+printing|(?:is\s+)?disabled)/i);
    if (pMatch) {
      const name = pMatch[1];
      const stateStr = pMatch[2].toLowerCase();
      const connected = !stateStr.includes("disabled");
      const status = stateStr.includes("printing") ? "printing" : connected ? "idle" : "offline";
      printers.push({
        id: `mac-${name.toLowerCase().replace(/[^a-z0-9]+/g, "-")}`,
        name,
        model: name.replace(/_/g, " "),
        portName: "CUPS",
        isDefault: false,
        connected,
        status,
        statusLabel: connected ? "Connected · Ready" : "Offline",
        supportsColor: true,
        capabilities: { color: null, duplex: null },
        detectedAt: now,
      });
    }
  }
  for (const p of printers) {
    if (defaultName && p.name === defaultName) p.isDefault = true;
  }
  return printers;
}

class PrinterEngine {
  constructor() {
    this.cachedPrinters = [];
    this.lastDetectedAt = null;
  }

  detectPrinters() {
    return new Promise((resolve) => {
      if (process.platform === "win32") {
        const psScript = `
$ErrorActionPreference = 'SilentlyContinue'
$wmi = Get-CimInstance Win32_Printer | Select-Object Name, DriverName, PortName, Default, WorkOffline, PrinterStatus, DetectedErrorState
if (-not $wmi) { $wmi = Get-WmiObject Win32_Printer | Select-Object Name, DriverName, PortName, Default, WorkOffline, PrinterStatus, DetectedErrorState }
$out = @()
foreach ($p in $wmi) {
  $cfg = Get-PrintConfiguration -PrinterName $p.Name
  $out += [PSCustomObject]@{
    Name = $p.Name
    DriverName = $p.DriverName
    PortName = $p.PortName
    Default = [bool]$p.Default
    WorkOffline = [bool]$p.WorkOffline
    PrinterStatus = $p.PrinterStatus
    DetectedErrorState = $p.DetectedErrorState
    Color = if ($cfg) { [bool]$cfg.Color } else { $null }
    Duplex = if ($cfg -and $cfg.DuplexingMode) { $cfg.DuplexingMode -ne 'OneSided' } else { $null }
  }
}
$out | ConvertTo-Json -Compress -Depth 3
`;
        execFile(
          "powershell.exe",
          ["-NoProfile", "-NonInteractive", "-Command", psScript],
          { timeout: 10000, windowsHide: true },
          (err, stdout) => {
            if (!err && stdout) {
              const list = parseWindowsPrintersJson(stdout);
              this.cachedPrinters = list;
              this.lastDetectedAt = new Date().toISOString();
              resolve(list);
              return;
            }
            resolve(this.cachedPrinters);
          },
        );
        return;
      }

      if (process.platform === "darwin") {
        execFile("lpstat", ["-p", "-d"], { timeout: 5000 }, (err, stdout) => {
          if (!err && stdout) {
            const list = parseMacLpstat(stdout);
            this.cachedPrinters = list;
            this.lastDetectedAt = new Date().toISOString();
            resolve(list);
            return;
          }
          resolve(this.cachedPrinters);
        });
        return;
      }

      resolve([]);
    });
  }
}

module.exports = {
  PrinterEngine,
  parseWindowsPrintersJson,
  parseMacLpstat,
  mapWindowsPrinterStatus,
};
