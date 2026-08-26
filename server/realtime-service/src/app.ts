import express, { Express, Request, Response, NextFunction } from 'express';
import { configureSecurityMiddlewares } from './middlewares/security.middleware';
import { httpRateLimiter } from './middlewares/rate-limit.middleware';
import { HealthController } from './controllers/health.controller';
import { ConnectionsController } from './controllers/connections.controller';
import { StatisticsController } from './controllers/statistics.controller';
import { authenticateHttp } from './middlewares/auth.middleware';
import { BaseAppError } from './errors/base.error';
import { logger } from './utils/logger';

export const createApp = (): Express => {
  const app = express();

  // Apply Helmet, CORS, and Body Parsers
  configureSecurityMiddlewares(app);

  // Apply Rate Limiter
  app.use(httpRateLimiter);

  // Public Endpoints
  app.get('/health', HealthController.getHealth);

  // Authenticated Administrative Monitoring Endpoints
  app.get('/connections', authenticateHttp, ConnectionsController.getConnections);
  app.get('/statistics', authenticateHttp, StatisticsController.getStatistics);

  // 404 Handler
  app.use((req: Request, res: Response) => {
    res.status(404).json({ error: 'Endpoint not found', path: req.path });
  });

  // Global Error Handler
  app.use((err: Error, req: Request, res: Response, _next: NextFunction) => {
    if (err instanceof BaseAppError) {
      logger.warn(`Operational error: ${err.message}`, { code: err.code, statusCode: err.statusCode, path: req.path });
      res.status(err.statusCode).json({
        error: err.name,
        code: err.code,
        message: err.message,
        details: (err as any).details,
      });
      return;
    }

    logger.error('Unhandled Application Error', { error: err.message, stack: err.stack, path: req.path });
    res.status(500).json({
      error: 'InternalServerError',
      code: 'INTERNAL_SERVER_ERROR',
      message: 'An unexpected internal error occurred.',
    });
  });

  return app;
};
