import { IRoutingGrpcClient } from '../../interfaces/grpc/routing-grpc-client.interface.js';
import { logger } from '../../config/logger.js';

export class RoutingGrpcClient implements IRoutingGrpcClient {
  private readonly endpoint: string;

  constructor(endpoint: string) {
    this.endpoint = endpoint;
    logger.info(`RoutingGrpcClient initialized for target: ${this.endpoint}`);
  }

  async calculateRoute(request: {
    tenantId: string;
    userId: string;
    origin: { latitude: number; longitude: number };
    destination: { latitude: number; longitude: number };
    preferencesJson: string;
  }): Promise<{ routeId: string; distanceKm: number; estimatedDurationMinutes: number; waypointsJson: string }> {
    logger.info(`[gRPC RoutingStub] Calculating route for tenant: ${request.tenantId}, user: ${request.userId}`);
    return {
      routeId: `route_${Date.now()}`,
      distanceKm: 8.45,
      estimatedDurationMinutes: 24.5,
      waypointsJson: JSON.stringify([request.origin, request.destination]),
    };
  }
}
