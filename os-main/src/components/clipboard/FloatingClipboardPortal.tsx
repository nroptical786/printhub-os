import { useCallback, useEffect, useState } from "react";
import {
  ClipboardCheck,
  Download,
  Laptop,
  Lock,
  Monitor,
  RefreshCw,
  ShieldCheck,
  Sparkles,
  Trash2,
  Unlock,
  CheckCircle2,
  AlertTriangle,
  Keyboard,
  HardDrive,
  EyeOff,
  ArrowDownToLine,
} from "lucide-react";
import { toast } from "sonner";

import {
  FloatingClipboardIcon,
  ImagesAndFilesIcon,
  PinnedVaultIcon,
} from "@/components/clipboard/ClipboardIcons";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/lib/auth";
import { cn } from "@/lib/utils";

interface CompanionDevice {
  id: string;
  userId: string;
  deviceId: string;
  deviceName: string;
  osPlatform: string;
  appVersion: string;
  status: "authorized" | "revoked";
  lastActiveAt: string;
  createdAt: string;
}

interface CompanionMembership {
  userId: string;
  email: string;
  planTier: string;
  status: string;
  periodEndsAt: string | null;
  maxDevices: number;
}

interface Entitlement {
  unlocked: boolean;
  reason: string;
}

interface ReleaseManifest {
  ok: boolean;
  latestVersion: string;
  releaseTag?: string;
  fileName?: string;
  downloadUrl: string;
  sha256?: string;
  error?: string;
}

const LOCAL_COMPANION_HEALTH_URL = "http://127.0.0.1:47821/health";

export function FloatingClipboardPortal() {
  const { user, demoUser } = useAuth();
  const userId = user?.id || demoUser?.id || "demo-operator-01";

  const [release, setRelease] = useState<ReleaseManifest | null>(null);
  const [releaseLoading, setReleaseLoading] = useState(true);
  const [releaseError, setReleaseError] = useState<string | null>(null);
  const [devices, setDevices] = useState<CompanionDevice[]>([]);
  const [membership, setMembership] = useState<CompanionMembership | null>(null);
  const [entitlement, setEntitlement] = useState<Entitlement | null>(null);
  const [loading, setLoading] = useState(true);
  const [revokingId, setRevokingId] = useState<string | null>(null);
  const [editingDeviceId, setEditingDeviceId] = useState<string | null>(null);
  const [editingName, setEditingName] = useState("");
  const [companionOnline, setCompanionOnline] = useState<"checking" | "online" | "offline">(
    "checking",
  );
  const [companionInfo, setCompanionInfo] = useState<{
    version?: string;
    monitoring?: boolean;
  } | null>(null);
  const [droppedPreview, setDroppedPreview] = useState<{
    type: "text" | "file";
    content: string;
  } | null>(null);

  const fetchServerLicenseState = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch(`/api/companion/devices?userId=${encodeURIComponent(userId)}`, {
        cache: "no-store",
      });
      if (res.ok) {
        const data = (await res.json()) as {
          ok: boolean;
          devices: CompanionDevice[];
          membership: CompanionMembership | null;
          entitlement: Entitlement;
        };
        setDevices(data.devices || []);
        setMembership(data.membership);
        setEntitlement(data.entitlement);
      }
    } catch {
      // Ignore transient network errors
    } finally {
      setLoading(false);
    }
  }, [userId]);

  const checkLocalCompanion = useCallback(async () => {
    setCompanionOnline("checking");
    try {
      const controller = new AbortController();
      const timeout = setTimeout(() => controller.abort(), 1500);
      const res = await fetch(LOCAL_COMPANION_HEALTH_URL, {
        signal: controller.signal,
        cache: "no-store",
      });
      clearTimeout(timeout);
      if (res.ok) {
        const info = (await res.json()) as { version?: string; monitoring?: boolean };
        setCompanionInfo(info);
        setCompanionOnline("online");
        return;
      }
    } catch {
      // Companion not running locally
    }
    setCompanionInfo(null);
    setCompanionOnline("offline");
  }, []);

  const loadRelease = useCallback(async () => {
    setReleaseLoading(true);
    setReleaseError(null);
    try {
      const res = await fetch("/api/companion/release", { cache: "no-store" });
      const data = (await res.json()) as ReleaseManifest;
      if (!res.ok || !data.ok || !data.latestVersion || !data.downloadUrl) {
        setRelease(null);
        setReleaseError(data.error || "Unable to fetch latest release metadata.");
        return;
      }
      setRelease(data);
    } catch {
      setRelease(null);
      setReleaseError("Unable to reach release service.");
    } finally {
      setReleaseLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadRelease();
    void fetchServerLicenseState();
    void checkLocalCompanion();
  }, [loadRelease, fetchServerLicenseState, checkLocalCompanion]);

  const handleRevokeDevice = async (deviceId: string, deviceName: string) => {
    setRevokingId(deviceId);
    try {
      const res = await fetch("/api/companion/revoke", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ userId, deviceId }),
      });
      const data = (await res.json()) as { ok: boolean; error?: string };
      if (!res.ok || !data.ok) {
        toast.error(data.error || "Failed to revoke device");
        return;
      }
      toast.success(`Deactivated ${deviceName}. It will lock on next license check.`);
      await fetchServerLicenseState();
    } catch {
      toast.error("Could not contact licensing server");
    } finally {
      setRevokingId(null);
    }
  };

  const handleRenameDevice = async (deviceId: string) => {
    const clean = editingName.trim();
    if (!clean) return;
    try {
      const res = await fetch("/api/companion/rename", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ userId, deviceId, deviceName: clean }),
      });
      const data = (await res.json()) as { ok: boolean; error?: string };
      if (!res.ok || !data.ok) {
        toast.error(data.error || "Failed to rename device");
        return;
      }
      toast.success(`Renamed device to ${clean}`);
      setEditingDeviceId(null);
      await fetchServerLicenseState();
    } catch {
      toast.error("Could not contact licensing server");
    }
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      const file = e.dataTransfer.files[0];
      if (!file) return;
      setDroppedPreview({
        type: "file",
        content: `${file.name} (${Math.round(file.size / 1024)} KB · ${file.type || "image/file"})`,
      });
      toast.success(`Received dropped file: ${file.name}`);
      return;
    }
    const text = e.dataTransfer.getData("text/plain");
    if (text) {
      setDroppedPreview({ type: "text", content: text });
      toast.success("Received dropped clipboard text!");
    }
  };

  const authorizedDevices = devices.filter((d) => d.status === "authorized");
  const isUnlocked = entitlement?.unlocked ?? false;

  return (
    <div className="space-y-6 pb-12">
      {/* 1. Hero Banner */}
      <section className="relative overflow-hidden rounded-3xl border border-primary/20 bg-linear-to-br from-primary/10 via-card to-background p-6 shadow-soft md:p-8">
        <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
          <div className="space-y-2.5 max-w-2xl">
            <div className="flex flex-wrap items-center gap-2">
              <Badge className="gradient-primary text-primary-foreground border-none font-bold text-xs px-3 py-1 flex items-center gap-1.5">
                <Sparkles className="size-3.5" /> Special Feature
              </Badge>
              <Badge variant="outline" className="border-border/70 text-xs">
                Windows 10 / 11 (x64)
              </Badge>
              <Badge variant="outline" className="border-border/70 text-xs">
                {releaseLoading
                  ? "Checking..."
                  : release?.latestVersion
                    ? `Version ${release.latestVersion}`
                    : "Release Unavailable"}
              </Badge>
            </div>

            <h2 className="text-2xl font-black tracking-tight text-foreground md:text-3xl">
              Floating Clipboard Manager
            </h2>
            <p className="text-sm leading-relaxed text-muted-foreground">
              A lightweight Windows Desktop Companion that stays accessible across Notepad,
              Microsoft Word, WhatsApp, Chrome, and Print Hub. Organize copied text, images, and
              pinned items locally with zero cloud clipboard uploads.
            </p>
          </div>

          {/* Download CTA */}
          <div className="flex flex-col gap-2.5 shrink-0">
            {releaseLoading ? (
              <div className="inline-flex items-center justify-center gap-2 rounded-2xl bg-muted px-6 py-3.5 text-sm font-bold text-muted-foreground">
                <RefreshCw className="size-4 animate-spin" />
                <span>Checking latest release...</span>
              </div>
            ) : release?.downloadUrl ? (
              <>
                <a
                  href={release.downloadUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  download={release.fileName || `PrintHub-Companion-Setup-${release.latestVersion}.exe`}
                  data-testid="companion-download-link"
                  className="inline-flex items-center justify-center gap-2.5 rounded-2xl gradient-primary px-6 py-3.5 text-sm font-extrabold text-primary-foreground shadow-glow transition-opacity hover:opacity-95"
                >
                  <Download className="size-4" />
                  <span>Download Windows Companion</span>
                </a>
                <p
                  data-testid="companion-release-version"
                  className="text-center text-[11px] text-muted-foreground"
                >
                  Windows NSIS Installer · v{release.latestVersion} · Local-First SQLite
                </p>
              </>
            ) : (
              <div className="flex flex-col items-center gap-1.5 rounded-2xl border border-amber-500/30 bg-amber-500/10 px-4 py-3 text-center">
                <span className="text-xs font-bold text-amber-600">
                  {releaseError || "Release download temporarily unavailable"}
                </span>
                <button
                  type="button"
                  onClick={() => void loadRelease()}
                  className="text-[11px] font-bold text-primary underline"
                >
                  Retry release lookup
                </button>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* 2. Live Status Strip: Membership + Desktop Connection + Device Quota */}
      <section className="grid gap-4 md:grid-cols-3">
        {/* Membership Entitlement */}
        <div className="surface-card rounded-3xl p-5 shadow-soft">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
              Membership Entitlement
            </span>
            {isUnlocked ? (
              <span className="inline-flex size-8 items-center justify-center rounded-xl bg-emerald-500/15 text-emerald-600">
                <Unlock className="size-4" />
              </span>
            ) : (
              <span className="inline-flex size-8 items-center justify-center rounded-xl bg-amber-500/15 text-amber-600">
                <Lock className="size-4" />
              </span>
            )}
          </div>
          <p className="mt-3 text-lg font-extrabold capitalize">
            {loading
              ? "Checking..."
              : `${membership?.planTier || "None"} · ${membership?.status?.replace("_", " ") || "Unknown"}`}
          </p>
          <p className="mt-1 text-xs text-muted-foreground">
            {entitlement?.reason || "Server-authoritative verification active"}
          </p>
        </div>

        {/* Local Desktop Companion Connection */}
        <div className="surface-card rounded-3xl p-5 shadow-soft">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
              Desktop Companion Status
            </span>
            <button
              type="button"
              onClick={() => void checkLocalCompanion()}
              className="rounded-lg p-1.5 text-muted-foreground hover:bg-accent hover:text-foreground"
              title="Refresh local companion status"
            >
              <RefreshCw
                className={cn("size-3.5", companionOnline === "checking" && "animate-spin")}
              />
            </button>
          </div>
          <div className="mt-3 flex items-center gap-2">
            <span
              className={cn(
                "size-2.5 rounded-full",
                companionOnline === "online"
                  ? "bg-emerald-500 animate-pulse"
                  : companionOnline === "checking"
                    ? "bg-amber-500"
                    : "bg-muted-foreground/40",
              )}
            />
            <p className="text-lg font-extrabold">
              {companionOnline === "online"
                ? "Connected (Running)"
                : companionOnline === "checking"
                  ? "Checking..."
                  : "Not Detected Locally"}
            </p>
          </div>
          <p className="mt-1 text-xs text-muted-foreground">
            {companionOnline === "online"
              ? `Companion v${companionInfo?.version || release?.latestVersion || "unknown"} · Monitoring ${companionInfo?.monitoring ? "ON" : "Paused"}`
              : "Install & launch the Windows Companion app to connect."}
          </p>
        </div>

        {/* Device Quota */}
        <div className="surface-card rounded-3xl p-5 shadow-soft">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
              Authorized Devices
            </span>
            <span className="inline-flex size-8 items-center justify-center rounded-xl bg-primary-soft text-primary">
              <Monitor className="size-4" />
            </span>
          </div>
          <p className="mt-3 text-lg font-extrabold">
            {authorizedDevices.length} / {membership?.maxDevices ?? 0} Active PCs
          </p>
          <p className="mt-1 text-xs text-muted-foreground">
            Deactivate unused devices below to register a new PC.
          </p>
        </div>
      </section>

      {/* 3. Three Primary Categories Overview & Security Architecture */}
      <section className="grid gap-4 md:grid-cols-3">
        {[
          {
            title: "1. Copy (Text History)",
            desc: "Auto-captures Unicode text from Notepad, Word, WhatsApp, Chrome & PDFs with source app tags, multi-select copy, and OLE drag-and-drop.",
            icon: FloatingClipboardIcon,
          },
          {
            title: "2. Images & Files",
            desc: "Captures copied screenshots, PNG/JPG/WebP images, and copied Windows file references (PDFs & docs) with thumbnails and native FileDrop drag-and-drop.",
            icon: ImagesAndFilesIcon,
          },
          {
            title: "3. Pinned (Combined Vault)",
            desc: "Pin critical text snippets, images, or files for permanent retention across restarts. Unpinning never deletes original history.",
            icon: PinnedVaultIcon,
          },
        ].map((card) => (
          <div key={card.title} className="glass rounded-3xl p-5 shadow-soft">
            <card.icon className="size-5 text-primary" />
            <h3 className="mt-3 text-sm font-extrabold">{card.title}</h3>
            <p className="mt-1.5 text-xs leading-relaxed text-muted-foreground">{card.desc}</p>
          </div>
        ))}
      </section>

      {/* 4. Manage Authorized Devices */}
      <section className="surface-card rounded-3xl p-6 shadow-soft">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 className="text-base font-extrabold">Manage Authorized Devices</h3>
            <p className="text-xs text-muted-foreground">
              Windows PCs signed into your Print Hub membership. Revoking a device locks its
              clipboard access on next verification.
            </p>
          </div>
          <Button
            variant="outline"
            size="sm"
            onClick={() => void fetchServerLicenseState()}
            className="rounded-2xl text-xs font-semibold"
          >
            <RefreshCw className="mr-1.5 size-3.5" /> Refresh Devices
          </Button>
        </div>

        <div className="mt-4 divide-y divide-border/60 rounded-2xl border border-border/60 bg-background/60">
          {devices.length === 0 ? (
            <div className="p-6 text-center text-xs text-muted-foreground">
              No Windows Companion devices registered yet. Download, install, and sign in on your
              Windows PC to authorize it.
            </div>
          ) : (
            devices.map((dev) => (
              <div key={dev.id} className="flex flex-wrap items-center justify-between gap-3 p-4">
                <div className="flex items-center gap-3">
                  <span className="inline-flex size-10 items-center justify-center rounded-2xl bg-primary-soft text-primary">
                    <Laptop className="size-5" />
                  </span>
                  <div>
                      <div className="flex flex-wrap items-center gap-2">
                        {editingDeviceId === dev.id ? (
                          <div className="flex items-center gap-1.5">
                            <input
                              type="text"
                              value={editingName}
                              onChange={(e) => setEditingName(e.target.value)}
                              className="h-7 rounded-xl border border-border bg-background px-2.5 text-xs font-semibold"
                              maxLength={80}
                            />
                            <Button
                              size="sm"
                              onClick={() => void handleRenameDevice(dev.id)}
                              className="h-7 rounded-xl text-xs"
                            >
                              Save
                            </Button>
                            <Button
                              size="sm"
                              variant="ghost"
                              onClick={() => setEditingDeviceId(null)}
                              className="h-7 rounded-xl text-xs"
                            >
                              Cancel
                            </Button>
                          </div>
                        ) : (
                          <p className="text-sm font-bold">{dev.deviceName}</p>
                        )}
                        <Badge
                          variant="outline"
                          className={cn(
                            "text-[10px] font-bold",
                            dev.status === "authorized"
                              ? "border-emerald-500/30 bg-emerald-500/10 text-emerald-700"
                              : "border-destructive/30 bg-destructive/10 text-destructive",
                          )}
                        >
                          {dev.status === "authorized" ? "Authorized" : "Revoked"}
                        </Badge>
                      </div>
                      <p className="text-xs text-muted-foreground">
                        {dev.osPlatform.toLowerCase().includes("mac") ? "macOS Desktop" : "Windows Desktop"} · {dev.osPlatform} · v{dev.appVersion}
                      </p>
                      <p className="text-[11px] text-muted-foreground">
                        Registered {new Date(dev.createdAt).toLocaleDateString("en-IN")} · Last active{" "}
                        {new Date(dev.lastActiveAt).toLocaleString("en-IN")}
                      </p>
                    </div>
                  </div>

                  {dev.status === "authorized" && (
                  <div className="flex items-center gap-2">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => {
                        setEditingDeviceId(dev.id);
                        setEditingName(dev.deviceName);
                      }}
                      className="rounded-2xl text-xs font-semibold"
                    >
                      Rename
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      disabled={revokingId === dev.id}
                      onClick={() => void handleRevokeDevice(dev.id, dev.deviceName)}
                      className="rounded-2xl border-destructive/30 text-xs font-bold text-destructive hover:bg-destructive/10"
                    >
                      <Trash2 className="mr-1.5 size-3.5" />
                      {revokingId === dev.id ? "Revoking..." : "Deactivate"}
                    </Button>
                  </div>
                  )}
                </div>
                ))
          )}
              </div>
      </section>

      {/* 5. Interactive Print Hub Drag-and-Drop Test Target */}
      <section
        onDragOver={(e) => e.preventDefault()}
        onDrop={handleDrop}
        className="rounded-3xl border-2 border-dashed border-primary/30 bg-primary-soft/20 p-6 text-center transition-colors hover:border-primary/60"
      >
        <ArrowDownToLine className="mx-auto size-6 text-primary" />
        <h3 className="mt-2 text-sm font-extrabold">Print Hub Drag-and-Drop Test Target</h3>
        <p className="mt-1 text-xs text-muted-foreground">
          Drag any text card or captured image from the Floating Clipboard Manager and drop it here
          to verify cross-window transfer.
        </p>
        {droppedPreview && (
          <div className="mx-auto mt-4 max-w-lg rounded-2xl border border-border bg-card p-3 text-left text-xs shadow-2xs">
            <span className="font-bold uppercase text-primary">
              {droppedPreview.type} received:
            </span>
            <p className="mt-1 break-all text-foreground">{droppedPreview.content}</p>
          </div>
        )}
      </section>

      {/* 6. Installation, Security & Troubleshooting */}
      <section className="grid gap-4 md:grid-cols-2">
        <div className="surface-card rounded-3xl p-6 shadow-soft space-y-3">
          <h3 className="text-sm font-extrabold flex items-center gap-2">
            <Keyboard className="size-4 text-primary" /> Installation & Usage Guide
          </h3>
          <ol className="list-decimal list-inside space-y-2 text-xs text-muted-foreground">
            <li>
              Download and run{" "}
              <code className="text-foreground font-semibold">
                {release?.fileName ||
                  (release?.latestVersion
                    ? `PrintHub-Companion-Setup-${release.latestVersion}.exe`
                    : "PrintHub-Companion-Setup-<latest>.exe")}
              </code>{" "}
              on Windows 10/11.
            </li>
            <li>Sign in with your active Print Hub account credentials inside the Companion.</li>
            <li>Grant explicit clipboard monitoring consent to start capturing text & images.</li>
            <li>
              Press{" "}
              <kbd className="rounded bg-muted px-1.5 py-0.5 font-mono text-foreground">
                Ctrl+Shift+V
              </kbd>{" "}
              anytime to toggle the floating panel across apps.
            </li>
            <li>
              Drag text or images directly into Chrome, Word, Aadhaar/MeeSeva forms, or Print Hub
              tools.
            </li>
          </ol>
        </div>

        <div className="surface-card rounded-3xl p-6 shadow-soft space-y-3">
          <h3 className="text-sm font-extrabold flex items-center gap-2">
            <EyeOff className="size-4 text-emerald-600" /> Privacy, Security & Limitations
          </h3>
          <ul className="space-y-2 text-xs text-muted-foreground">
            <li className="flex items-start gap-2">
              <CheckCircle2 className="size-3.5 text-emerald-600 shrink-0 mt-0.5" />
              <span>
                <strong>Local-First Storage:</strong> All clipboard text and images remain in your
                Windows AppData SQLite database. Never uploaded to Print Hub servers.
              </span>
            </li>
            <li className="flex items-start gap-2">
              <CheckCircle2 className="size-3.5 text-emerald-600 shrink-0 mt-0.5" />
              <span>
                <strong>DPAPI Token Encryption:</strong> Auth tokens are encrypted at rest via
                Windows DPAPI (<code className="text-foreground">safeStorage</code>).
              </span>
            </li>
            <li className="flex items-start gap-2">
              <AlertTriangle className="size-3.5 text-amber-600 shrink-0 mt-0.5" />
              <span>
                <strong>Sensitive Content Filter:</strong> Heuristic rules skip JWTs, private keys,
                and API keys; however, always pause monitoring before copying passwords.
              </span>
            </li>
          </ul>
        </div>
      </section>
    </div>
  );
}
