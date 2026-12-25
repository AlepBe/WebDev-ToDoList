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

function getVercelAllowedOrigins(): string[] {
  return [
    process.env.VERCEL_URL ? `https://${process.env.VERCEL_URL}` : '',
    process.env.VERCEL_BRANCH_URL
      ? `https://${process.env.VERCEL_BRANCH_URL}`
      : '',
    process.env.VERCEL_PROJECT_PRODUCTION_URL
      ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
      : '',
  ].filter(Boolean);
}

export function createApp(): Application {
  const app = express();
  const { corsOrigins } = getEnvConfig();

  app.disable('x-powered-by');
  app.use(securityHeaders);

  app.use(
    cors((req, callback) => {
      const origin = req.headers.origin;
      const host = req.headers.host;
      const isSameOrigin =
        Boolean(origin && host) &&
        (origin === `https://${host}` || origin === `http://${host}`);
      const vercelOrigins = getVercelAllowedOrigins();

      const isAllowed =
        !origin ||
        isSameOrigin ||
        corsOrigins.includes('*') ||
        corsOrigins.includes(origin) ||
        vercelOrigins.includes(origin);

      if (isAllowed) {
        callback(null, {
          origin: true,
          methods: ['GET', 'POST', 'PATCH', 'DELETE', 'OPTIONS'],
          allowedHeaders: ['Content-Type', 'Accept'],
        });
      } else {
        callback(
          new BadRequestError(`Origin ${origin} is not permitted by CORS`)
        );
      }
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
