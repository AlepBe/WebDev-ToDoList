import { Router } from 'express';
import { getDatabase } from '../config/database';

const healthRouter = Router();

healthRouter.get('/', (_req, res) => {
  const db = getDatabase();
  const dbCheck = db.prepare('SELECT 1 AS ok').get() as { ok: number };

  res.status(200).json({
    success: true,
    data: {
      status: 'ok',
      service: 'TaskFlow REST API',
      database: dbCheck?.ok === 1 ? 'connected' : 'degraded',
      timestamp: new Date().toISOString(),
    },
  });
});

export default healthRouter;
