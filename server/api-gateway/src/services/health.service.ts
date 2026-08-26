import mongoose from 'mongoose';
import { IHealthService, IHealthStatus } from '../interfaces/services/health-service.interface.js';

export class HealthService implements IHealthService {
  private startTime = Date.now();

  async getHealthStatus(): Promise<IHealthStatus> {
    const isDbConnected = mongoose.connection.readyState === 1;

    return {
      gateway: {
        status: 'UP',
        uptimeSeconds: Math.floor((Date.now() - this.startTime) / 1000),
        timestamp: new Date().toISOString(),
      },
      database: {
        status: isDbConnected ? 'UP' : 'DOWN',
        message: isDbConnected ? 'Connected to MongoDB' : 'Disconnected from MongoDB',
      },
      downstreamServices: {
        authService: { status: 'UP', message: 'gRPC stub ready' },
        routingService: { status: 'UP', message: 'gRPC stub ready' },
        mapService: { status: 'UP', message: 'gRPC stub ready' },
        realtimeService: { status: 'UP', message: 'gRPC stub ready' },
      },
    };
  }
}
