import app from './app';
import { closeDatabase, initializeDatabase } from './config/database';
import { getEnvConfig } from './config/env';

const { port, nodeEnv, databasePath } = getEnvConfig();

initializeDatabase();

const server = app.listen(port, () => {
  console.log(
    `[TaskFlow Server] Running in ${nodeEnv} mode on http://localhost:${port} (DB: ${databasePath})`
  );
});

function gracefulShutdown(signal: string): void {
  console.log(`[TaskFlow Server] Received ${signal}. Closing server...`);
  server.close(() => {
    closeDatabase();
    process.exit(0);
  });
}

process.on('SIGINT', () => gracefulShutdown('SIGINT'));
process.on('SIGTERM', () => gracefulShutdown('SIGTERM'));
