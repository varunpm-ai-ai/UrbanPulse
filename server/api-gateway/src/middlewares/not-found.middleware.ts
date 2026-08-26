import { Request, Response, NextFunction } from 'express';
import { NotFoundError } from '../errors/index.js';

export const notFoundMiddleware = (req: Request, _res: Response, next: NextFunction): void => {
  const message = `Route not found: [${req.method}] ${req.originalUrl}`;
  next(new NotFoundError(message));
};
