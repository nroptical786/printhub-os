import { createFileRoute } from "@tanstack/react-router";
import type {} from "@tanstack/react-start";

const GITHUB_RELEASES_LATEST =
  "https://api.github.com/repos/nroptical786/printhub-os/releases/latest";

const FALLBACK_RELEASE = {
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
};

interface GitHubAsset {
  name?: string;
  browser_download_url?: string;
}

interface GitHubRelease {
  tag_name?: string;
  prerelease?: boolean;
  draft?: boolean;
  body?: string;
  published_at?: string;
  assets?: GitHubAsset[];
}

function parseSha256FromBody(body: string | undefined): string {
  if (!body) return "";
  const match = body.match(/SHA-?256:\s*([a-f0-9]{64})/i);
  return match ? match[1].toLowerCase() : "";
}

export const Route = createFileRoute("/api/companion/release")({
  server: {
    handlers: {
      GET: async () => {
        const controller = new AbortController();
        const timer = setTimeout(() => controller.abort(), 2500);
        try {
          const res = await fetch(GITHUB_RELEASES_LATEST, {
            signal: controller.signal,
            headers: {
              Accept: "application/vnd.github+json",
              "User-Agent": "PrintHub-Release-Manifest",
            },
          });
          if (res.ok) {
            const release = (await res.json()) as GitHubRelease;
            if (!release.draft && !release.prerelease && release.tag_name) {
              const version = release.tag_name.replace(/^v/i, "").trim();
              const exeAsset = (release.assets ?? []).find(
                (asset) =>
                  typeof asset.name === "string" &&
                  asset.name.toLowerCase().endsWith(".exe") &&
                  typeof asset.browser_download_url === "string" &&
                  asset.browser_download_url.startsWith("https://"),
              );
              if (version && exeAsset?.browser_download_url) {
                const parsedSha = parseSha256FromBody(release.body);
                const sha256 =
                  parsedSha ||
                  (version === FALLBACK_RELEASE.latestVersion ? FALLBACK_RELEASE.sha256 : "");
                return Response.json(
                  {
                    ok: true,
                    latestVersion: version,
                    minSupportedVersion: FALLBACK_RELEASE.minSupportedVersion,
                    platform: "win32-x64",
                    downloadUrl: exeAsset.browser_download_url,
                    downloadPath: `/downloads/${exeAsset.name}`,
                    sha256,
                    releaseNotes:
                      (release.body ?? "").trim() || FALLBACK_RELEASE.releaseNotes,
                    publishedAt: release.published_at || FALLBACK_RELEASE.publishedAt,
                  },
                  { headers: { "Cache-Control": "no-store" } },
                );
              }
            }
          }
        } catch {
          // Fall back safely when GitHub API is unreachable or times out.
        } finally {
          clearTimeout(timer);
        }

        return Response.json(FALLBACK_RELEASE, {
          headers: { "Cache-Control": "no-store" },
        });
      },
    },
  },
});
