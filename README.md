# Print Hub & Retro Handheld Clipboard Companion

Print Hub is a full-stack shop operating system (`os-main`) paired with a native Desktop Clipboard Companion (`desktop-companion`) designed as a compact, edge-docked handheld device.

## Architecture

- **`os-main/`** — Print Hub Web Application (TanStack Start, React 19, Vite, Tailwind CSS, Supabase, server-authoritative Companion licensing & device management APIs).
- **`desktop-companion/`** — Electron Desktop Companion for Windows (10/11) and prepared for macOS:
  - **Win32 Native Clipboard Watcher (`native/ClipboardWatcher.cs`)**: Event-driven `WM_CLIPBOARDUPDATE` listener capturing Unicode text, images, and File Explorer `CF_HDROP` file references.
  - **Retro Handheld UI**: Edge-docked matte-black/auto-themed handheld shell with protruding chevron handle, 3 main categories (`Saved Text`, `Saved Images / Files`, `Pinned`), Settings Control Center, and tactile rubber scroll wheel.
  - **Local-First SQLite (`sql.js` v2)**: Local storage in `%APPDATA%/PrintHubCompanion/printhub-clipboard.sqlite` with DPAPI-encrypted auth vault (`safeStorage`).
  - **Native Drag-and-Drop**: Outbound text & `webContents.startDrag` for images/files + inbound file/image/text drop import.
  - **Secure Updates**: Checks `/api/companion/release`, enforces HTTPS/localhost, verifies SHA-256 & PE header before launching installer.

## Development & Build

### Web Application (`os-main`)
```bash
cd os-main
cp .env.example .env
npm install
npm run dev
npm run build
```

### Desktop Companion (`desktop-companion`)
```bash
cd desktop-companion
npm install
npm test
npm run build:native   # Recompile Windows ClipboardWatcher.cs
npm run pack:win       # Build Windows NSIS installer
```
