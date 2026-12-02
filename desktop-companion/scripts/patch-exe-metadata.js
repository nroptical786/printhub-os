const path = require("node:path");
const fs = require("node:fs");

exports.default = async function afterPack(context) {
  if (context.electronPlatformName !== "win32") return;

  const { rcedit } = require("rcedit");
  const pkg = JSON.parse(
    fs.readFileSync(path.join(context.packager.projectDir, "package.json"), "utf8"),
  );
  const version = String(pkg.version || "1.2.2");
  const exePath = path.join(context.appOutDir, `${context.packager.appInfo.productFilename}.exe`);
  const icoPath = path.join(context.packager.projectDir, "assets", "icon.ico");

  if (!fs.existsSync(exePath)) {
    throw new Error(`afterPack: executable not found at ${exePath}`);
  }

  await rcedit(exePath, {
    "file-version": version,
    "product-version": version,
    icon: fs.existsSync(icoPath) ? icoPath : undefined,
    "version-string": {
      ProductName: "Print Hub Companion",
      FileDescription: "Print Hub Companion",
      CompanyName: "Print Hub / Ibrahim Labs",
      LegalCopyright: "Copyright © 2026 Print Hub",
      OriginalFilename: `${context.packager.appInfo.productFilename}.exe`,
      InternalName: "Print Hub Companion",
    },
  });
  console.log(`Patched Win32 VersionInfo on ${exePath} -> v${version}`);
};
