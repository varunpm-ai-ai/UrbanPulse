import morgan, { StreamOptions } from 'morgan';
import { Request } from 'express';
import { logger } from '../config/logger.js';

const stream: StreamOptions = {
  write: (message: string) => {
    logger.http(message.trim());
  },
};

morgan.token('request-id', (req: Request) => req.requestId || '-');
morgan.token('tenant-id', (req: Request) => req.tenantId || '-');

export const requestLoggerMiddleware = morgan(
  ':remote-addr - :method :url HTTP/:http-version :status :res[content-length] - :response-time ms [Req: :request-id] [Tenant: :tenant-id]',
  { stream }
);
