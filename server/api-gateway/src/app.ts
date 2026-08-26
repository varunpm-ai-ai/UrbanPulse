import express, { Express } from 'express';
import helmet from 'helmet';
import cors from 'cors';
import cookieParser from 'cookie-parser';
import { env } from './config/env.config.js';
import {
  requestIdMiddleware,
  tenantContextMiddleware,
  requestLoggerMiddleware,
  rateLimiterMiddleware,
  notFoundMiddleware,
  globalErrorHandler,
} from './middlewares/index.js';
import { createApiRouter } from './routes/index.js';

export const createApp = (): Express => {
  const app = express();

  // Security headers with Helmet
  app.use(helmet());

  // Cross-Origin Resource Sharing
  app.use(
    cors({
      origin: env.CORS_ORIGIN === '*' ? true : env.CORS_ORIGIN.split(','),
      credentials: true,
      methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
      allowedHeaders: ['Content-Type', 'Authorization', 'x-tenant-id', 'x-request-id'],
    })
  );

  // Request Rate Limiter
  app.use(rateLimiterMiddleware);

  // Body and Cookie Parsers
  app.use(express.json({ limit: '10mb' }));
  app.use(express.urlencoded({ extended: true, limit: '10mb' }));
  app.use(cookieParser());

  // Custom Request Tracing & Tenant Context Middlewares
  app.use(requestIdMiddleware);
  app.use(tenantContextMiddleware());

  // Morgan HTTP Request Logger
  app.use(requestLoggerMiddleware);

  // Mount API Gateway Routers
  app.use('/', createApiRouter());

  // 404 Route Not Found Handler
  app.use(notFoundMiddleware);

  // Global Centralized Error Handler
  app.use(globalErrorHandler);

  return app;
};
