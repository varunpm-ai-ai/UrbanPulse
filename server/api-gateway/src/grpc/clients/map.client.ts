import { IMapGrpcClient } from '../../interfaces/grpc/map-grpc-client.interface.js';
import { logger } from '../../config/logger.js';

export class MapGrpcClient implements IMapGrpcClient {
  private readonly endpoint: string;

  constructor(endpoint: string) {
    this.endpoint = endpoint;
    logger.info(`MapGrpcClient initialized for target: ${this.endpoint}`);
  }

  async getTileData(request: { zoom: number; x: number; y: number; tenantId: string }): Promise<{ tileBuffer: Uint8Array }> {
    logger.info(`[gRPC MapStub] Fetching map tile Z:${request.zoom} X:${request.x} Y:${request.y} for tenant: ${request.tenantId}`);
    return {
      tileBuffer: new Uint8Array([0, 1, 2, 3]),
    };
  }

  async geocodeAddress(request: { address: string; tenantId: string }): Promise<{ latitude: number; longitude: number; formattedAddress: string }> {
    logger.info(`[gRPC MapStub] Geocoding address "${request.address}" for tenant: ${request.tenantId}`);
    return {
      latitude: 12.9716,
      longitude: 77.5946,
      formattedAddress: request.address,
    };
  }
}
