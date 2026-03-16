import { createClient } from "@libsql/client";

// Supports local file DB for dev (file:vault.db) and Turso for production
export const db = createClient({
  url: process.env.TURSO_DATABASE_URL ?? "file:vault.db",
  authToken: process.env.TURSO_AUTH_TOKEN,
});

let initialized = false;

export async function getDb() {
  if (!initialized) {
    await db.batch(
      [
        {
          sql: `CREATE TABLE IF NOT EXISTS projects (
            id TEXT PRIMARY KEY,
            name TEXT NOT NULL,
            description TEXT,
            created_at DATETIME DEFAULT CURRENT_TIMESTAMP
          )`,
          args: [],
        },
        {
          sql: `CREATE TABLE IF NOT EXISTS credentials (
            id TEXT PRIMARY KEY,
            project_id TEXT NOT NULL,
            key_name TEXT NOT NULL,
            key_value TEXT NOT NULL,
            context TEXT,
            created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
            FOREIGN KEY (project_id) REFERENCES projects(id) ON DELETE CASCADE
          )`,
          args: [],
        },
      ],
      "deferred"
    );
    initialized = true;
  }
  return db;
}
