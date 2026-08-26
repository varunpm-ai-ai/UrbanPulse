import { logger } from '../utils/logger';

export class MapServiceClientStub {
  /**
   * Prepared client stub for outbound RPCs to Map Service
   */
  public async requestTrafficSnapshot(tenantId: string, boundingBox: number[]): Promise<any> {
    logger.info('[gRPC Client Stub] requestTrafficSnapshot call prepared', { tenantId, boundingBox });
    return { status: 'SNAPSHOT_PREPARED', segmentCount: 0 };
  }
}

export const mapServiceClientStub = new MapServiceClientStub();
