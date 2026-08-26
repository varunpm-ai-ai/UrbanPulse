import rateLimit from 'express-rate-limit';
import { ApiResponse } from '../utils/apiResponse.js';
import { ErrorCode, HttpStatusCode } from '../constants/http.js';

const rateLimitHandler = (_req: any, res: any) => {
  return ApiResponse.error(
    res,
    'Too many requests. Please try again later.',
    ErrorCode.TOO_MANY_REQUESTS,
    HttpStatusCode.TOO_MANY_REQUESTS
  );
};

export const loginRateLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 mins
  max: 5, // 5 login attempts per IP per 15 mins
  standardHeaders: true,
  legacyHeaders: false,
  handler: rateLimitHandler,
});

export const registerRateLimiter = rateLimit({
  windowMs: 60 * 60 * 1000, // 1 hour
  max: 5, // 5 registrations per IP per hour
  standardHeaders: true,
  legacyHeaders: false,
  handler: rateLimitHandler,
});

export const passwordResetRateLimiter = rateLimit({
  windowMs: 60 * 60 * 1000, // 1 hour
  max: 3, // 3 reset requests per IP per hour
  standardHeaders: true,
  legacyHeaders: false,
  handler: rateLimitHandler,
});

export const refreshTokenRateLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 mins
  max: 20, // 20 token refreshes per IP per 15 mins
  standardHeaders: true,
  legacyHeaders: false,
  handler: rateLimitHandler,
});

export const apiRateLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 mins
  max: 100, // 100 API requests per 15 mins
  standardHeaders: true,
  legacyHeaders: false,
  handler: rateLimitHandler,
});
