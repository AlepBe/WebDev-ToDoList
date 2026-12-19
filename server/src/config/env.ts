import path from 'path';
import dotenv from 'dotenv';

// Load server/.env if present, then root ../.env as fallback
dotenv.config({ path: path.resolve(__dirname, '../../.env') });
dotenv.config({ path: path.resolve(__dirname, '../../../.env') });

function parseCorsOrigins(raw: string | undefined): string[] {
  if (!raw || raw.trim() === '') {
    return ['http://localhost:5173', 'http://127.0.0.1:5173'];
  }
  return raw
    .split(',')
    .map((origin) => origin.trim())
    .filter(Boolean);
}

export function getEnvConfig() {
  const port = Number(process.env.PORT ?? 4000);
  return {
    nodeEnv: process.env.NODE_ENV ?? 'development',
    isProduction: process.env.NODE_ENV === 'production',
    port: Number.isFinite(port) && port > 0 ? port : 4000,
    corsOrigins: parseCorsOrigins(process.env.CORS_ORIGIN),
    databasePath: process.env.DATABASE_PATH ?? './data/taskflow.sqlite',
  };
}
