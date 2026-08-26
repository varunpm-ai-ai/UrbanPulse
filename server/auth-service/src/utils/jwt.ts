import jwt from 'jsonwebtoken';
import { env } from '../config/env.js';
import { IJwtPayload } from '../interfaces/token.interface.js';
import { UnauthorizedError } from '../errors/AppError.js';
import { ErrorCode } from '../constants/http.js';

export class JwtUtils {
  /**
   * Generates a signed Access Token.
   */
  public static generateAccessToken(payload: IJwtPayload): string {
    return jwt.sign(payload, env.JWT_ACCESS_SECRET, {
      expiresIn: env.JWT_ACCESS_EXPIRATION as any,
    });
  }

  /**
   * Generates a signed Refresh Token.
   */
  public static generateRefreshToken(payload: IJwtPayload): string {
    return jwt.sign(payload, env.JWT_REFRESH_SECRET, {
      expiresIn: env.JWT_REFRESH_EXPIRATION as any,
    });
  }

  /**
   * Verifies Access Token signature & expiration.
   */
  public static verifyAccessToken(token: string): IJwtPayload {
    try {
      return jwt.verify(token, env.JWT_ACCESS_SECRET) as IJwtPayload;
    } catch (err: any) {
      if (err.name === 'TokenExpiredError') {
        throw new UnauthorizedError('Access token expired', ErrorCode.TOKEN_EXPIRED);
      }
      throw new UnauthorizedError('Invalid access token', ErrorCode.TOKEN_INVALID);
    }
  }

  /**
   * Verifies Refresh Token signature & expiration.
   */
  public static verifyRefreshToken(token: string): IJwtPayload {
    try {
      return jwt.verify(token, env.JWT_REFRESH_SECRET) as IJwtPayload;
    } catch (err: any) {
      if (err.name === 'TokenExpiredError') {
        throw new UnauthorizedError('Refresh token expired', ErrorCode.TOKEN_EXPIRED);
      }
      throw new UnauthorizedError('Invalid refresh token', ErrorCode.TOKEN_INVALID);
    }
  }
}
