import { IRealtimeGrpcClient } from '../../interfaces/grpc/realtime-grpc-client.interface.js';
import { logger } from '../../config/logger.js';

export class RealtimeGrpcClient implements IRealtimeGrpcClient {
  private readonly endpoint: string;

  constructor(endpoint: string) {
    this.endpoint = endpoint;
    logger.info(`RealtimeGrpcClient initialized for target: ${this.endpoint}`);
  }

  async publishRiderLocation(request: { tenantId: string; userId: string; latitude: number; longitude: number; speed: number }): Promise<{ acknowledged: boolean }> {
    logger.info(`[gRPC RealtimeStub] Publishing location for rider ${request.userId} in tenant ${request.tenantId}`);
    return { acknowledged: true };
  }

  async broadcastAlert(request: { tenantId: string; alertType: string; message: string; boundsJson: string }): Promise<{ deliveredCount: number }> {
    logger.info(`[gRPC RealtimeStub] Broadcasting alert "${request.alertType}" in tenant ${request.tenantId}`);
    return { deliveredCount: 15 };
  }
}
