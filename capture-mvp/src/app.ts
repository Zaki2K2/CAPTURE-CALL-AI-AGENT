import cors from 'cors';
import express from 'express';
import helmet from 'helmet';
import morgan from 'morgan';
import path from 'path';
import { env } from './config/env';
import { errorHandler, notFoundHandler } from './middleware/errorHandler';
import { businessRouter } from './routes/businessRoutes';
import { callRouter } from './routes/callRoutes';
import { dashboardRouter } from './routes/dashboardRoutes';
import { webhookRouter } from './routes/webhookRoutes';

export function createApp() {
  const app = express();

  app.use(helmet());
  app.use(cors({ origin: env.CORS_ORIGIN === '*' ? true : env.CORS_ORIGIN }));
  app.use(express.json({ limit: '2mb' }));
  app.use(morgan(env.NODE_ENV === 'test' ? 'test' : 'dev'));
  app.use(express.static(path.join(process.cwd(), 'public')));

  app.get('/health', (_req, res) => {
    res.json({ success: true, service: 'capture-mvp', status: 'ok' });
  });

  app.use('/api/businesses', businessRouter);
  app.use('/api/calls', callRouter);
  app.use('/api/webhooks', webhookRouter);
  app.use('/api/dashboard', dashboardRouter);

  app.use(notFoundHandler);
  app.use(errorHandler);

  return app;
}
