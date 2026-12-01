import { createFileRoute } from "@tanstack/react-router";
import type { } from "@tanstack/react-start";

export const Route = createFileRoute("/api/companion/release")({
  server: {
    handlers: {
      GET: async () => {
        return Response.json(
          {
            ok: true,
            latestVersion: "1.0.0",
            minSupportedVersion: "1.0.0",
            platform: "win32-x64",
            downloadUrl:
              "https://github.com/nroptical786/printhub-os/releases/download/v1.0.0/PrintHub-Companion-Setup-1.0.0.exe",
            downloadPath: "/downloads/PrintHub-Companion-Setup-1.0.0.exe",
            sha256: "c60b2552ba80e9c9fd94a947dfca654d00684a251e6cd0d5a7dc29712105dee1",
            releaseNotes:
            "Print Hub Retro Handheld Clipboard Companion v1.0.0: matte-black edge-docked handheld device, tactile rubber scroll wheel, Saved Text / Images & Files / Pinned, Win32 clipboard + File Explorer CF_HDROP capture, native drag-and-drop, DPAPI token vault, auto-theme, and SHA-256 verified updates.",
            publishedAt: "2026-12-01T00:00:00Z",
          },
          { headers: { "Cache-Control": "no-store" } },
        );
      },
    },
  },
});
