const { spawn, execSync } = require("node:child_process");

const p = spawn("native/clipboard-watcher.exe");
p.stdout.on("data", (d) => {
  const txt = d.toString().trim();
  console.log("EVENT:", txt);
  if (txt.includes("clipboard_update")) {
    p.kill();
    process.exit(0);
  }
  if (txt.includes("watcher_ready")) {
    execSync('powershell -NoProfile -Command "Set-Clipboard -Value \'PrintHub Win32 Event Test\'"');
  }
});
setTimeout(() => {
  console.error("Timeout waiting for WM_CLIPBOARDUPDATE");
  p.kill();
  process.exit(1);
}, 5000);
