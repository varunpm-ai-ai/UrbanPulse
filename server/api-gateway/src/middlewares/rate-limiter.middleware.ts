import rateLimit from 'express-rate-limit';
import { env } from '../config/env.config.js';
import { ResponseFormatter } from '../utils/index.js';
import { ErrorCode, HttpStatusCode } from '../constants/index.js';

export const rateLimiterMiddleware = rateLimit({
  windowMs: env.RATE_LIMIT_WINDOW_MS,
  max: env.RATE_LIMIT_MAX,
  standardHeaders: true,
  legacyHeaders: false,
  handler: (_req, res) => {
    return ResponseFormatter.error(
      res,
      'Too many requests from this IP, please try again later.',
      ErrorCode.TOO_MANY_REQUESTS,
      HttpStatusCode.TOO_MANY_REQUESTS,
    );
  },
});
