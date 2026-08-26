import { logger } from '../utils/logger';

export class ApiGatewayClientStub {
  /**
   * Prepared client stub for outbound RPCs to API Gateway
   */
  public async notifyGatewayUserStatus(tenantId: string, userId: string, status: 'ONLINE' | 'OFFLINE'): Promise<boolean> {
    logger.info('[gRPC Client Stub] notifyGatewayUserStatus call prepared', { tenantId, userId, status });
    return true;
  }
}

export const apiGatewayClientStub = new ApiGatewayClientStub();
