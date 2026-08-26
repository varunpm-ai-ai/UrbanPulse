import { CookieOptions } from 'express';
import { env } from './env.js';

export const REFRESH_TOKEN_COOKIE_NAME = 'up_refresh_token';

export const getRefreshTokenCookieOptions = (): CookieOptions => ({
  httpOnly: true,
  secure: env.COOKIE_SECURE, // true in production
  sameSite: 'strict',
  signed: true, // Signed cookie using COOKIE_SECRET
  domain: env.COOKIE_DOMAIN,
  path: '/api/v1/auth',
  maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
});

export const getClearCookieOptions = (): CookieOptions => ({
  httpOnly: true,
  secure: env.COOKIE_SECURE,
  sameSite: 'strict',
  signed: true,
  domain: env.COOKIE_DOMAIN,
  path: '/api/v1/auth',
});
