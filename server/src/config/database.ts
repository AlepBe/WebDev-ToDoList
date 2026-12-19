import fs from 'fs';
import path from 'path';
import Database from 'better-sqlite3';
import { getEnvConfig } from './env';

let dbInstance: Database.Database | null = null;

function resolveDbPath(rawPath: string): string {
  if (rawPath === ':memory:') {
    return ':memory:';
  }
  if (path.isAbsolute(rawPath)) {
    return rawPath;
  }
  // Resolve relative to the server/ package directory
  return path.resolve(__dirname, '../..', rawPath);
}

function applySchema(db: Database.Database): void {
  db.exec(`
    CREATE TABLE IF NOT EXISTS tasks (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      title TEXT NOT NULL CHECK(length(trim(title)) > 0 AND length(title) <= 200),
      description TEXT NOT NULL DEFAULT '',
      priority TEXT NOT NULL DEFAULT 'Medium' CHECK(priority IN ('Low', 'Medium', 'High')),
      due_date TEXT NULL,
      completed INTEGER NOT NULL DEFAULT 0 CHECK(completed IN (0, 1)),
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );

    CREATE INDEX IF NOT EXISTS idx_tasks_completed ON tasks(completed);
    CREATE INDEX IF NOT EXISTS idx_tasks_priority ON tasks(priority);
    CREATE INDEX IF NOT EXISTS idx_tasks_due_date ON tasks(due_date);
    CREATE INDEX IF NOT EXISTS idx_tasks_created_at ON tasks(created_at);
  `);
}

export function initializeDatabase(customPath?: string): Database.Database {
  if (dbInstance) {
    dbInstance.close();
    dbInstance = null;
  }

  const configuredPath = customPath ?? getEnvConfig().databasePath;
  const resolvedPath = resolveDbPath(configuredPath);

  if (resolvedPath !== ':memory:') {
    const dir = path.dirname(resolvedPath);
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
    }
  }

  const db = new Database(resolvedPath);
  if (resolvedPath !== ':memory:') {
    db.pragma('journal_mode = WAL');
  }
  db.pragma('foreign_keys = ON');

  applySchema(db);
  dbInstance = db;
  return db;
}

export function getDatabase(): Database.Database {
  if (!dbInstance) {
    return initializeDatabase();
  }
  return dbInstance;
}

export function closeDatabase(): void {
  if (dbInstance) {
    dbInstance.close();
    dbInstance = null;
  }
}
