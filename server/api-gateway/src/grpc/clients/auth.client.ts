import { IAuthGrpcClient } from '../../interfaces/grpc/auth-grpc-client.interface.js';
import { logger } from '../../config/logger.js';

export class AuthGrpcClient implements IAuthGrpcClient {
  private readonly endpoint: string;

  constructor(endpoint: string) {
    this.endpoint = endpoint;
    logger.info(`AuthGrpcClient initialized for target: ${this.endpoint}`);
  }

  async validateToken(request: { token: string; tenantId: string }): Promise<{ isValid: boolean; userId: string; email: string; role: string }> {
    logger.info(`[gRPC AuthStub] Validating token for tenant: ${request.tenantId}`);
    return {
      isValid: true,
      userId: 'usr_stub_101',
      email: 'rider@urbanpulse.io',
      role: 'CYCLIST',
    };
  }

  async authenticateUser(request: { email: string; passwordHash: string; tenantId: string }): Promise<{ userId: string; token: string }> {
    logger.info(`[gRPC AuthStub] Authenticating ${request.email} for tenant: ${request.tenantId}`);
    return {
      userId: 'usr_stub_101',
      token: 'jwt_mock_token_urbanpulse_2026',
    };
  }
}
