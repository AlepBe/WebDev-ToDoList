import fs from 'fs';
import os from 'os';
import path from 'path';
import Database from 'better-sqlite3';
import { seedDemoTasksIfEmpty } from './demoSeed';
import { getEnvConfig } from './env';

let dbInstance: Database.Database | null = null;

export function resolveDbPath(rawPath: string): string {
  if (rawPath === ':memory:') {
    return ':memory:';
  }
  if (process.env.VERCEL === '1' && !path.isAbsolute(rawPath)) {
    const fileName = path.basename(rawPath) || 'taskflow.sqlite';
    return path.join(os.tmpdir(), fileName);
  }
  if (path.isAbsolute(rawPath)) {
    return rawPath;
  }
  return path.resolve(__dirname, '../..', rawPath);
}

function applySchema(db: Database.Database): void {
  db.exec(`
    CREATE TABLE IF NOT EXISTS tasks (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      title TEXT NOT NULL CHECK(length(trim(title)) > 0 AND length(title) <= 200),
      description TEXT NOT NULL DEFAULT '',
      category TEXT NOT NULL DEFAULT 'General',
      priority TEXT NOT NULL DEFAULT 'Medium' CHECK(priority IN ('Low', 'Medium', 'High')),
      status TEXT NOT NULL DEFAULT 'todo' CHECK(status IN ('todo', 'in_progress', 'on_review', 'completed')),
      due_date TEXT NULL,
      completed INTEGER NOT NULL DEFAULT 0 CHECK(completed IN (0, 1)),
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );
  `);

  // Idempotent migration for pre-existing SQLite databases
  const columns = db.prepare('PRAGMA table_info(tasks)').all() as Array<{
    name: string;
  }>;
  const colNames = new Set(columns.map((c) => c.name));

  if (!colNames.has('category')) {
    db.exec(
      `ALTER TABLE tasks ADD COLUMN category TEXT NOT NULL DEFAULT 'General'`
    );
  }

  if (!colNames.has('status')) {
    db.exec(
      `ALTER TABLE tasks ADD COLUMN status TEXT NOT NULL DEFAULT 'todo'`
    );
    db.exec(`UPDATE tasks SET status = 'completed' WHERE completed = 1`);
  }

  db.exec(`
    CREATE INDEX IF NOT EXISTS idx_tasks_completed ON tasks(completed);
    CREATE INDEX IF NOT EXISTS idx_tasks_status ON tasks(status);
    CREATE INDEX IF NOT EXISTS idx_tasks_category ON tasks(category);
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
  if (
    process.env.VERCEL === '1' &&
    resolvedPath !== ':memory:' &&
    process.env.SEED_DEMO_TASKS !== 'false'
  ) {
    seedDemoTasksIfEmpty(db);
  }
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
