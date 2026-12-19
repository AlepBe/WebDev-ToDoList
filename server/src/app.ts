import cors from 'cors';
import express, { Application } from 'express';
import { getEnvConfig } from './config/env';
import {
  BadRequestError,
  errorHandler,
  notFoundRouteHandler,
} from './middleware/errorHandler';
import { securityHeaders } from './middleware/securityHeaders';
import apiRouter from './routes';

export function createApp(): Application {
  const app = express();
  const { corsOrigins } = getEnvConfig();

  app.disable('x-powered-by');
  app.use(securityHeaders);

  app.use(
    cors({
      origin: (origin, callback) => {
        if (
          !origin ||
          corsOrigins.includes('*') ||
          corsOrigins.includes(origin)
        ) {
          callback(null, true);
        } else {
          callback(new BadRequestError(`Origin ${origin} is not permitted by CORS`));
        }
      },
      methods: ['GET', 'POST', 'PATCH', 'DELETE', 'OPTIONS'],
      allowedHeaders: ['Content-Type', 'Accept'],
    })
  );

  app.use(express.json({ limit: '100kb' }));

  app.use('/api', apiRouter);

  app.use(notFoundRouteHandler);
  app.use(errorHandler);

  return app;
}

const app = createApp();
export default app;
