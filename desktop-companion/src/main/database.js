const fs = require("node:fs");
const path = require("node:path");
const crypto = require("node:crypto");
const initSqlJs = require("sql.js");

class ClipboardDatabase {
  constructor(baseDir) {
    this.baseDir = baseDir;
    this.dbPath = path.join(baseDir, "printhub-clipboard.sqlite");
    this.imagesDir = path.join(baseDir, "storage", "images");
    this.thumbsDir = path.join(baseDir, "storage", "thumbnails");
    this.filesDir = path.join(baseDir, "storage", "files");
    this.db = null;
    this.SQL = null;
  }

  async init() {
    fs.mkdirSync(this.baseDir, { recursive: true });
    fs.mkdirSync(this.imagesDir, { recursive: true });
    fs.mkdirSync(this.thumbsDir, { recursive: true });
    fs.mkdirSync(this.filesDir, { recursive: true });

    this.SQL = await initSqlJs();
    if (fs.existsSync(this.dbPath)) {
      const fileBuffer = fs.readFileSync(this.dbPath);
      this.db = new this.SQL.Database(fileBuffer);
    } else {
      this.db = new this.SQL.Database();
    }

    this.runMigrations();
    this.persist();
  }

  runMigrations() {
    this.db.run(`
      CREATE TABLE IF NOT EXISTS schema_migrations (
        version INTEGER PRIMARY KEY,
        applied_at TEXT NOT NULL
      );
    `);

    const res = this.db.exec("SELECT MAX(version) as v FROM schema_migrations;");
    const currentVersion = res[0]?.values?.[0]?.[0] || 0;

    if (currentVersion < 1) {
      this.db.run(`
        CREATE TABLE IF NOT EXISTS clipboard_items (
          id TEXT PRIMARY KEY,
          type TEXT NOT NULL CHECK (type IN ('text', 'image')),
          content TEXT,
          preview TEXT,
          image_path TEXT,
          thumbnail_path TEXT,
          width INTEGER,
          height INTEGER,
          byte_size INTEGER NOT NULL DEFAULT 0,
          content_hash TEXT NOT NULL,
          source_app TEXT NOT NULL DEFAULT 'Windows',
          window_title TEXT DEFAULT '',
          is_pinned INTEGER NOT NULL DEFAULT 0,
          pinned_at TEXT,
          created_at TEXT NOT NULL
        );

        CREATE INDEX IF NOT EXISTS idx_items_created ON clipboard_items(created_at DESC);
        CREATE INDEX IF NOT EXISTS idx_items_pinned ON clipboard_items(is_pinned, pinned_at DESC);
        CREATE INDEX IF NOT EXISTS idx_items_hash ON clipboard_items(content_hash);
        CREATE INDEX IF NOT EXISTS idx_items_type ON clipboard_items(type);

        CREATE TABLE IF NOT EXISTS app_settings (
          key TEXT PRIMARY KEY,
          value TEXT NOT NULL
        );

        INSERT INTO schema_migrations (version, applied_at) VALUES (1, '${new Date().toISOString()}');
      `);
    }

    if (currentVersion < 2) {
      this.db.run("BEGIN TRANSACTION;");
      try {
        this.db.run(`
          CREATE TABLE clipboard_items_v2 (
            id TEXT PRIMARY KEY,
            type TEXT NOT NULL CHECK (type IN ('text', 'image', 'file')),
            content TEXT,
            preview TEXT,
            image_path TEXT,
            thumbnail_path TEXT,
            file_path TEXT,
            file_name TEXT,
            mime_type TEXT,
            width INTEGER,
            height INTEGER,
            byte_size INTEGER NOT NULL DEFAULT 0,
            content_hash TEXT NOT NULL,
            source_app TEXT NOT NULL DEFAULT 'Windows',
            window_title TEXT DEFAULT '',
            is_pinned INTEGER NOT NULL DEFAULT 0,
            pinned_at TEXT,
            created_at TEXT NOT NULL
          );

          INSERT INTO clipboard_items_v2 (
            id, type, content, preview, image_path, thumbnail_path,
            width, height, byte_size, content_hash, source_app, window_title,
            is_pinned, pinned_at, created_at
          )
          SELECT
            id, type, content, preview, image_path, thumbnail_path,
            width, height, byte_size, content_hash, source_app, window_title,
            is_pinned, pinned_at, created_at
          FROM clipboard_items;

          DROP TABLE clipboard_items;
          ALTER TABLE clipboard_items_v2 RENAME TO clipboard_items;

          CREATE INDEX IF NOT EXISTS idx_items_created ON clipboard_items(created_at DESC);
          CREATE INDEX IF NOT EXISTS idx_items_pinned ON clipboard_items(is_pinned, pinned_at DESC);
          CREATE INDEX IF NOT EXISTS idx_items_hash ON clipboard_items(content_hash);
          CREATE INDEX IF NOT EXISTS idx_items_type ON clipboard_items(type);

          INSERT INTO schema_migrations (version, applied_at) VALUES (2, '${new Date().toISOString()}');
        `);
        this.db.run("COMMIT;");
      } catch (err) {
        this.db.run("ROLLBACK;");
        throw err;
      }
    }
  }

  persist() {
    if (!this.db) return;
    const data = this.db.export();
    const buffer = Buffer.from(data);
    const tmpPath = `${this.dbPath}.tmp`;
    fs.writeFileSync(tmpPath, buffer);
    fs.renameSync(tmpPath, this.dbPath);
  }

  getSetting(key, defaultValue = null) {
    const stmt = this.db.prepare("SELECT value FROM app_settings WHERE key = ?;");
    stmt.bind([key]);
    if (stmt.step()) {
      const row = stmt.getAsObject();
      stmt.free();
      try {
        return JSON.parse(row.value);
      } catch {
        return row.value;
      }
    }
    stmt.free();
    return defaultValue;
  }

  setSetting(key, value) {
    const serialized = JSON.stringify(value);
    this.db.run(
      "INSERT INTO app_settings (key, value) VALUES (?, ?) ON CONFLICT(key) DO UPDATE SET value = excluded.value;",
      [key, serialized],
    );
    this.persist();
  }

  findLatestByHash(hash) {
    const stmt = this.db.prepare(
      "SELECT id, created_at FROM clipboard_items WHERE content_hash = ? ORDER BY created_at DESC LIMIT 1;",
    );
    stmt.bind([hash]);
    const found = stmt.step() ? stmt.getAsObject() : null;
    stmt.free();
    return found;
  }

  insertItem(item) {
    const id = item.id || crypto.randomUUID();
    const now = item.createdAt || new Date().toISOString();

    this.db.run(
      `INSERT INTO clipboard_items (
        id, type, content, preview, image_path, thumbnail_path,
        file_path, file_name, mime_type,
        width, height, byte_size, content_hash, source_app, window_title,
        is_pinned, pinned_at, created_at
    ) VALUES(?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?); `,
      [
        id,
        item.type,
        item.content ?? null,
        item.preview ?? null,
        item.imagePath ?? null,
        item.thumbnailPath ?? null,
        item.filePath ?? null,
        item.fileName ?? null,
        item.mimeType ?? null,
        item.width ?? null,
        item.height ?? null,
        item.byteSize ?? 0,
        item.contentHash,
        item.sourceApp || "Windows",
        item.windowTitle || "",
        item.isPinned ? 1 : 0,
        item.isPinned ? now : null,
        now,
      ],
    );
    this.persist();
    return this.getById(id);
  }

  getById(id) {
    const stmt = this.db.prepare("SELECT * FROM clipboard_items WHERE id = ?;");
    stmt.bind([id]);
    const row = stmt.step() ? this.mapRow(stmt.getAsObject()) : null;
    stmt.free();
    return row;
  }

  listItems({ category = "copy", search = "", sort = "newest", limit = 100, offset = 0 } = {}) {
    const conditions = [];
    const params = [];

    if (category === "copy") {
      conditions.push("type = 'text'");
    } else if (category === "images") {
      conditions.push("type IN ('image', 'file')");
    } else if (category === "files") {
      conditions.push("type = 'file'");
    } else if (category === "pinned") {
      conditions.push("is_pinned = 1");
    }

    const q = (search || "").trim().toLowerCase();
    if (q) {
      conditions.push(
        "(LOWER(COALESCE(content, '')) LIKE ? OR LOWER(COALESCE(file_name, '')) LIKE ? OR LOWER(COALESCE(source_app, '')) LIKE ? OR LOWER(COALESCE(window_title, '')) LIKE ?)",
      );
      const pattern = `%${q}%`;
      params.push(pattern, pattern, pattern, pattern);
    }

    const where = conditions.length > 0 ? `WHERE ${conditions.join(" AND ")} ` : "";
    const orderBy =
      category === "pinned"
        ? sort === "oldest"
          ? "ORDER BY pinned_at ASC"
          : "ORDER BY pinned_at DESC"
        : sort === "oldest"
          ? "ORDER BY created_at ASC"
          : "ORDER BY created_at DESC";

    const sql = `SELECT * FROM clipboard_items ${where} ${orderBy} LIMIT ? OFFSET ?; `;
    params.push(limit, offset);

    const stmt = this.db.prepare(sql);
    stmt.bind(params);
    const items = [];
    while (stmt.step()) {
      items.push(this.mapRow(stmt.getAsObject()));
    }
    stmt.free();
    return items;
  }

  togglePin(id) {
    const current = this.getById(id);
    if (!current) return null;
    const nextPinned = current.isPinned ? 0 : 1;
    const pinnedAt = nextPinned ? new Date().toISOString() : null;
    this.db.run("UPDATE clipboard_items SET is_pinned = ?, pinned_at = ? WHERE id = ?;", [
      nextPinned,
      pinnedAt,
      id,
    ]);
    this.persist();
    return this.getById(id);
  }

  deleteItem(id) {
    const item = this.getById(id);
    if (!item) return false;
    this.db.run("DELETE FROM clipboard_items WHERE id = ?;", [id]);
    this.persist();
    this.removeLocalFiles(item);
    return true;
  }

  clearHistory({ keepPinned = true } = {}) {
    const selectSql = keepPinned
      ? "SELECT * FROM clipboard_items WHERE is_pinned = 0;"
      : "SELECT * FROM clipboard_items;";
    const stmt = this.db.prepare(selectSql);
    const toRemove = [];
    while (stmt.step()) {
      toRemove.push(this.mapRow(stmt.getAsObject()));
    }
    stmt.free();

    const deleteSql = keepPinned
      ? "DELETE FROM clipboard_items WHERE is_pinned = 0;"
      : "DELETE FROM clipboard_items;";
    this.db.run(deleteSql);
    this.persist();

    for (const item of toRemove) {
      this.removeLocalFiles(item);
    }
    return toRemove.length;
  }

  enforceQuota({ maxItems = 500, maxBytes = 250 * 1024 * 1024 } = {}) {
    // Never silently delete pinned items
    const stmt = this.db.prepare(
      "SELECT * FROM clipboard_items WHERE is_pinned = 0 ORDER BY created_at DESC;",
    );
    const unpinned = [];
    while (stmt.step()) {
      unpinned.push(this.mapRow(stmt.getAsObject()));
    }
    stmt.free();

    let totalBytes = unpinned.reduce((acc, i) => acc + (i.byteSize || 0), 0);
    const toDelete = [];

    for (let i = unpinned.length - 1; i >= 0; i--) {
      if (i + 1 > maxItems || totalBytes > maxBytes) {
        const victim = unpinned[i];
        toDelete.push(victim);
        totalBytes -= victim.byteSize || 0;
      }
    }

    for (const victim of toDelete) {
      this.deleteItem(victim.id);
    }
    return toDelete.length;
  }

  getStorageStats() {
    const res = this.db.exec(`
    SELECT
    COUNT(*) as totalCount,
      SUM(CASE WHEN type = 'text' THEN 1 ELSE 0 END) as textCount,
      SUM(CASE WHEN type = 'image' THEN 1 ELSE 0 END) as imageCount,
      SUM(CASE WHEN type = 'file' THEN 1 ELSE 0 END) as fileCount,
      SUM(CASE WHEN is_pinned = 1 THEN 1 ELSE 0 END) as pinnedCount,
      COALESCE(SUM(byte_size), 0) as totalBytes
      FROM clipboard_items;
    `);
    const row = res[0]?.values?.[0] || [0, 0, 0, 0, 0, 0];
    return {
      totalCount: Number(row[0] || 0),
      textCount: Number(row[1] || 0),
      imageCount: Number(row[2] || 0),
      fileCount: Number(row[3] || 0),
      pinnedCount: Number(row[4] || 0),
      totalBytes: Number(row[5] || 0),
    };
  }

  integrityCheck() {
    const res = this.db.exec("PRAGMA integrity_check;");
    const status = res[0]?.values?.[0]?.[0] || "unknown";
    return status === "ok";
  }

  exportBackupJson() {
    const items = this.listItems({ category: "all", limit: 10000 });
    return {
      exportedAt: new Date().toISOString(),
      version: 1,
      stats: this.getStorageStats(),
      items,
    };
  }

  removeLocalFiles(item) {
    for (const p of [item.imagePath, item.thumbnailPath, item.filePath]) {
      if (p && fs.existsSync(p)) {
        try {
          fs.unlinkSync(p);
        } catch {
          // Ignore file unlink race
        }
      }
    }
  }

  mapRow(r) {
    return {
      id: r.id,
      type: r.type,
      content: r.content,
      preview: r.preview,
      imagePath: r.image_path,
      thumbnailPath: r.thumbnail_path,
      filePath: r.file_path,
      fileName: r.file_name,
      mimeType: r.mime_type,
      width: r.width,
      height: r.height,
      byteSize: r.byte_size,
      contentHash: r.content_hash,
      sourceApp: r.source_app,
      windowTitle: r.window_title,
      isPinned: Boolean(r.is_pinned),
      pinnedAt: r.pinned_at,
      createdAt: r.created_at,
    };
  }
}

module.exports = { ClipboardDatabase };
