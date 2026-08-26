import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import { UnauthorizedError } from '../errors/index.js';
import { env } from '../config/env.config.js';
import { HEADER_AUTHORIZATION } from '../constants/index.js';

export const authMiddleware = (req: Request, _res: Response, next: NextFunction): void => {
  const authHeader = req.headers[HEADER_AUTHORIZATION] || (req.headers.authorization as string);

  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return next(new UnauthorizedError('Authentication token missing or invalid format'));
  }

  const token = authHeader.split(' ')[1];

  if (!token) {
    return next(new UnauthorizedError('Token payload missing'));
  }

  try {
    const decoded = jwt.verify(token, env.JWT_SECRET) as {
      userId: string;
      email: string;
      role?: string;
      tenantId?: string;
    };

    req.user = {
      userId: decoded.userId || 'usr_mock_101',
      email: decoded.email || 'user@urbanpulse.io',
      role: decoded.role || 'CYCLIST',
      tenantId: decoded.tenantId || req.tenantId || 'tenant-default',
    };

    next();
  } catch (error) {
    if (env.NODE_ENV === 'development' && token.startsWith('mock_')) {
      req.user = {
        userId: 'usr_mock_dev_101',
        email: 'dev_cyclist@urbanpulse.io',
        role: 'CYCLIST',
        tenantId: req.tenantId || 'tenant-default',
      };
      return next();
    }
    return next(new UnauthorizedError('Invalid or expired authentication token', error));
  }
};
