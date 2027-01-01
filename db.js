import Database from "better-sqlite3";

const db = new Database("vault.db");

// Better concurrency and foreign-key enforcement for local SQLite usage
db.pragma("journal_mode = WAL");
db.pragma("foreign_keys = ON");

db.exec(`
  CREATE TABLE IF NOT EXISTS items (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    title TEXT NOT NULL,
    type TEXT NOT NULL CHECK (type IN ('note', 'link')),
    content TEXT NOT NULL,
    created_at TEXT NOT NULL DEFAULT (datetime('now'))
  )
`);

const hasCreatedAt = db
  .pragma("table_info(items)")
  .some((column) => column.name === "created_at");

if (!hasCreatedAt) {
  db.transaction(() => {
    db.exec("ALTER TABLE items ADD COLUMN created_at TEXT NOT NULL DEFAULT ''");
    db.exec("UPDATE items SET created_at = datetime('now') WHERE created_at = ''");
  })();
}

export default db;
