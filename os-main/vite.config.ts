// @lovable.dev/vite-tanstack-config already includes the following — do NOT add them manually
// or the app will break with duplicate plugins:
//   - TanStack devtools (dev-only, first), tanstackStart, viteReact, tailwindcss, tsConfigPaths,
//     nitro (build-only using cloudflare as a default target), VITE_* env injection, @ path alias,
//     React/TanStack dedupe, error logger plugins, and sandbox detection (port/host/strictPort).
// You can pass additional config via defineConfig({ vite: { ... }, etc... }) if needed.
import { defineConfig } from "@lovable.dev/vite-tanstack-config";
import path from "node:path";
import fs from "node:fs";
import { fileURLToPath } from "node:url";

const rootDir = fileURLToPath(new URL(".", import.meta.url));

function fixWindowsWasiPathsPlugin() {
  const extensions = [".ts", ".tsx", ".js", ".jsx", ".mjs", ".cjs", "/index.ts", "/index.tsx", ""];
  const toPosix = (p: string) => p.replace(/\\/g, "/");
  return {
    name: "fix-windows-wasi-paths",
    enforce: "pre" as const,
    resolveId(source: string, importer?: string) {
      if (source === "unenv/polyfill/timers") {
        return "\0virtual:unenv-polyfill-timers";
      }
      if (source.includes("_internal/utils") || source.endsWith("_internal/utils.mjs")) {
        return "\0virtual:unenv-internal-utils";
      }
      if (
        source === "virtual:tanstack-start-server-entry" ||
        source.includes("tanstack-start-server-entry")
      ) {
        return toPosix(path.resolve(rootDir, "src/server.ts"));
      }
      if (source === "#tanstack-router-entry" || source.includes("tanstack-router-entry")) {
        return toPosix(path.resolve(rootDir, "src/router.tsx"));
      }
      if (source === "#tanstack-start-entry" || source.includes("tanstack-start-entry")) {
        return toPosix(path.resolve(rootDir, "src/start.ts"));
      }
      if (source.startsWith("@/")) {
        const rel = source.slice(2);
        const target = path.resolve(rootDir, "src", rel);
        for (const ext of extensions) {
          const file = target + ext;
          if (fs.existsSync(file) && fs.statSync(file).isFile()) {
            return toPosix(file);
          }
        }
        return toPosix(target);
      }
      if (source.includes("C:") || source.includes("C:/") || source.includes("C:\\")) {
        const cIdx = Math.max(source.lastIndexOf("C:/"), source.lastIndexOf("C:\\"));
        const clean = toPosix(source.slice(cIdx));
        if (fs.existsSync(clean) && fs.statSync(clean).isFile()) {
          return clean;
        }
        for (const ext of extensions) {
          const file = clean + ext;
          if (fs.existsSync(file) && fs.statSync(file).isFile()) {
            return toPosix(file);
          }
        }
        return clean;
      }
      if (importer && (source.startsWith("./") || source.startsWith("../"))) {
        const cleanImporter = importer.includes("C:")
          ? importer.slice(Math.max(importer.lastIndexOf("C:/"), importer.lastIndexOf("C:\\")))
          : importer;
        const base = path.dirname(cleanImporter);
        const target = path.resolve(base, source);
        for (const ext of extensions) {
          const file = target + ext;
          if (fs.existsSync(file) && fs.statSync(file).isFile()) {
            return toPosix(file);
          }
        }
      }
      return null;
    },
    load(id: string) {
      if (id === "\0virtual:unenv-polyfill-timers") {
        return "export {};";
      }
      if (id === "\0virtual:unenv-internal-utils") {
        return `export function createNotImplementedError(name) { return function() { throw new Error("[unenv] " + name + " is not implemented yet!"); }; }`;
      }
      const cIdx = Math.max(id.lastIndexOf("C:/"), id.lastIndexOf("C:\\"));
      if (cIdx > 0) {
        const cleanPath = id.slice(cIdx);
        if (fs.existsSync(cleanPath)) {
          return fs.promises.readFile(cleanPath, "utf8");
        }
      }
      return null;
    },
  };
}

function dedupeReactPlugin() {
  return {
    name: "dedupe-react-deps",
    configureServer(server: any) {
      server.middlewares.use((req: any, res: any, next: any) => {
        const originalEnd = res.end;
        const originalWrite = res.write;
        let chunks: Buffer[] = [];

        res.write = function (chunk: any, encoding?: any, callback?: any) {
          if (chunk) {
            chunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk, encoding));
          }
          return true;
        };

        res.end = function (chunk: any, encoding?: any, callback?: any) {
          if (chunk) {
            chunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk, encoding));
          }
          if (chunks.length === 0) {
            return originalEnd.call(res, chunk, encoding, callback);
          }
          let body = Buffer.concat(chunks).toString("utf-8");
          if (body.includes("/node_modules/.vite/deps/")) {
            body = body.replace(
              /(["']\/node_modules\/\.vite\/deps\/[a-zA-Z0-9_@.-]+)\?v=[a-zA-Z0-9_-]+/g,
              "$1",
            );
            res.setHeader("content-length", Buffer.byteLength(body));
            return originalEnd.call(res, body, "utf-8", callback);
          }
          return originalEnd.call(res, Buffer.concat(chunks), encoding, callback);
        };

        next();
      });
    },
  };
}

export default defineConfig({
  tanstackStart: {
    // Redirect TanStack Start's bundled server entry to src/server.ts (our SSR error wrapper).
    // nitro/vite builds from this
    server: { entry: "server" },
  },
  vite: {
    plugins: [fixWindowsWasiPathsPlugin(), dedupeReactPlugin()],
    ssr: {
      noExternal: ["tslib"],
    },
    environments: {
      server: {
        optimizeDeps: {
          noDiscovery: true,
        },
      },
    },
  },
});
