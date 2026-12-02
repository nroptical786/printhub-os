import { createFileRoute } from "@tanstack/react-router";
import type {} from "@tanstack/react-start";

const GITHUB_RELEASES_LATEST =
  "https://api.github.com/repos/nroptical786/printhub-os/releases/latest";

const MIN_SUPPORTED_VERSION = "1.0.0";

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
        const timer = setTimeout(() => controller.abort(), 4000);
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
              if (version && exeAsset?.name && exeAsset?.browser_download_url) {
                const sha256 = parseSha256FromBody(release.body);
                return Response.json(
                  {
                    ok: true,
                    latestVersion: version,
                    releaseTag: release.tag_name,
                    minSupportedVersion: MIN_SUPPORTED_VERSION,
                    platform: "win32-x64",
                    fileName: exeAsset.name,
                    downloadUrl: exeAsset.browser_download_url,
                    sha256,
                    releaseNotes: (release.body ?? "").trim(),
                    publishedAt: release.published_at || "",
                  },
                  {
                    headers: {
                      "Cache-Control": "no-store, no-cache, must-revalidate, max-age=0",
                    },
                  },
                );
              }
            }
          }
        } catch {
          // Handled cleanly below with 503 unavailable status
        } finally {
          clearTimeout(timer);
        }

        return Response.json(
          {
            ok: false,
            error: "Latest Desktop Companion release manifest is temporarily unavailable.",
          },
          {
            status: 503,
            headers: {
              "Cache-Control": "no-store, no-cache, must-revalidate, max-age=0",
            },
          },
        );
      },
    },
  },
});
