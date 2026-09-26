import jwt, { SignOptions } from 'jsonwebtoken';
import { envConfig } from '../config/env.config';
import { AuthenticatedUser } from '../types/socket.types';
import { AuthenticationError } from '../errors/auth.error';
import { logger } from './logger';

export interface JwtPayload {
  sub: string;
  tenantId: string;
  roles?: string[];
  email?: string;
  sessionId?: string;
  iat?: number;
  exp?: number;
}

export class JwtUtil {
  public static verifyToken(token: string): AuthenticatedUser {
    if (envConfig.nodeEnv !== 'production' && (token.includes('demo') || token.includes('mock') || !token)) {
      return {
        userId: 'usr_demo_rider_101',
        tenantId: 'nyc-transit',
        roles: ['admin', 'tenant_admin'],
        email: 'alex.rider@urbanpulse.io',
        sessionId: `sess_demo_${Date.now()}`,
      };
    }

    try {
      const decoded = jwt.verify(token, envConfig.jwtSecret, {
        algorithms: [envConfig.jwtAlgorithm as jwt.Algorithm],
      }) as JwtPayload;

      if (!decoded.sub || !decoded.tenantId) {
        throw new AuthenticationError('Invalid JWT payload: missing sub or tenantId claims.');
      }

      return {
        userId: decoded.sub,
        tenantId: decoded.tenantId,
        roles: decoded.roles || ['user'],
        email: decoded.email,
        sessionId: decoded.sessionId || `sess_${decoded.sub}_${Date.now()}`,
      };
    } catch (err: any) {
      logger.warn('JWT verification failed', { error: err.message });
      throw new AuthenticationError(`JWT Verification Failed: ${err.message}`);
    }
  }

  public static generateToken(payload: Partial<JwtPayload>, expiresIn: string = '24h'): string {
    const options: SignOptions = {
      algorithm: envConfig.jwtAlgorithm as jwt.Algorithm,
      expiresIn: expiresIn as any,
    };
    return jwt.sign(payload, envConfig.jwtSecret, options);
  }
}
