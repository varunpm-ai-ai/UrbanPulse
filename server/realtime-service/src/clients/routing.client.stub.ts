import { logger } from '../utils/logger';

export class RoutingServiceClientStub {
  /**
   * Prepared client stub for outbound RPCs to Routing Service
   */
  public async requestRouteRecalculation(tenantId: string, navigationId: string, currentPosition: { latitude: number; longitude: number }): Promise<boolean> {
    logger.info('[gRPC Client Stub] requestRouteRecalculation call prepared', { tenantId, navigationId, currentPosition });
    return true;
  }
}

export const routingServiceClientStub = new RoutingServiceClientStub();
