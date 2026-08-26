import express, { Application, Request, Response } from 'express';
import helmet from 'helmet';
import cors from 'cors';
import cookieParser from 'cookie-parser';
import { env } from './config/env.js';
import { requestIdMiddleware } from './middlewares/requestId.middleware.js';
import { sanitizePayload } from './middlewares/sanitize.middleware.js';
import { apiRateLimiter } from './middlewares/rateLimiter.middleware.js';
import { errorHandler } from './middlewares/error.middleware.js';
import routes from './routes/index.js';
import { NotFoundError } from './errors/AppError.js';

const app: Application = express();

// Security Headers (Helmet)
app.use(
  helmet({
    contentSecurityPolicy: true,
    crossOriginEmbedderPolicy: true,
    referrerPolicy: { policy: 'strict-origin-when-cross-origin' },
  })
);

// CORS Policy
app.use(
  cors({
    origin: (origin, callback) => {
      // In development, allow requests with no origin (like mobile apps, curl, or Postman)
      if (!origin || env.NODE_ENV === 'development') return callback(null, true);
      return callback(null, true);
    },
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization', 'X-Tenant-Id', 'X-Request-ID', 'X-Device-Info'],
  })
);

// Request parsing & signing cookies
app.use(express.json({ limit: '1mb' }));
app.use(express.urlencoded({ extended: true, limit: '1mb' }));
app.use(cookieParser(env.COOKIE_SECRET));

// Global request identification & sanitization
app.use(requestIdMiddleware);
app.use(sanitizePayload);

// Global API rate limiting
app.use('/api', apiRateLimiter);

// API Version 1 Routes
app.use('/api/v1', routes);

// 404 Route Handler
app.use((_req: Request, _res: Response, next) => {
  next(new NotFoundError('API endpoint not found'));
});

// Global Error Handler Middleware
app.use(errorHandler);

export default app;
