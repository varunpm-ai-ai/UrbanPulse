import jwt from 'jsonwebtoken';
import {
  IAuthService,
  ILoginCredentials,
  IRegisterData,
  IAuthResult,
  IAuthTokens,
} from '../interfaces/services/auth-service.interface.js';
import { IAuthGrpcClient } from '../interfaces/grpc/auth-grpc-client.interface.js';
import { ITenantContext, IUserContext } from '../types/index.js';
import { env } from '../config/env.config.js';
import { UnauthorizedError } from '../errors/index.js';
import { logger } from '../config/logger.js';

export class AuthService implements IAuthService {
  constructor(private readonly authGrpcClient?: IAuthGrpcClient) {}

  async login(credentials: ILoginCredentials, tenantContext: ITenantContext): Promise<IAuthResult> {
    logger.info(`[AuthService] Processing login for ${credentials.email} [Tenant: ${tenantContext.tenantId}]`);

    if (this.authGrpcClient) {
      await this.authGrpcClient.authenticateUser({
        email: credentials.email,
        passwordHash: credentials.password || '',
        tenantId: tenantContext.tenantId,
      });
    }

    const userId = `usr_${Math.floor(100000 + Math.random() * 900000)}`;
    const user: IUserContext = {
      userId,
      email: credentials.email,
      role: 'CYCLIST',
      tenantId: tenantContext.tenantId,
    };

    const tokens = this.generateTokens(user);

    return { user, tokens };
  }

  async register(data: IRegisterData, tenantContext: ITenantContext): Promise<IAuthResult> {
    logger.info(`[AuthService] Registering user ${data.email} [Tenant: ${tenantContext.tenantId}]`);

    const userId = `usr_${Math.floor(100000 + Math.random() * 900000)}`;
    const user: IUserContext = {
      userId,
      email: data.email,
      role: 'CYCLIST',
      tenantId: tenantContext.tenantId,
    };

    const tokens = this.generateTokens(user);

    return { user, tokens };
  }

  async logout(userId: string, _token: string, tenantContext: ITenantContext): Promise<{ success: boolean }> {
    logger.info(`[AuthService] Logging out user ${userId} with token [Tenant: ${tenantContext.tenantId}]`);
    return { success: true };
  }

  async refreshToken(refreshToken: string, tenantContext: ITenantContext): Promise<IAuthTokens> {
    try {
      const decoded = jwt.verify(refreshToken, env.JWT_SECRET) as IUserContext;
      return this.generateTokens({
        userId: decoded.userId,
        email: decoded.email,
        role: decoded.role,
        tenantId: tenantContext.tenantId,
      });
    } catch {
      throw new UnauthorizedError('Invalid refresh token');
    }
  }

  async verifyJWT(token: string, _tenantContext: ITenantContext): Promise<IUserContext> {
    try {
      const decoded = jwt.verify(token, env.JWT_SECRET) as IUserContext;
      return decoded;
    } catch {
      throw new UnauthorizedError('JWT verification failed');
    }
  }

  async getCurrentUser(userId: string, tenantContext: ITenantContext): Promise<IUserContext> {
    return {
      userId,
      email: 'active.cyclist@urbanpulse.io',
      role: 'CYCLIST',
      tenantId: tenantContext.tenantId,
    };
  }

  private generateTokens(user: IUserContext): IAuthTokens {
    const accessToken = jwt.sign(user, env.JWT_SECRET, { expiresIn: '1d' });
    const refreshToken = jwt.sign({ userId: user.userId, tenantId: user.tenantId }, env.JWT_SECRET, {
      expiresIn: '7d',
    });

    return {
      accessToken,
      refreshToken,
      expiresIn: 86400,
    };
  }
}
