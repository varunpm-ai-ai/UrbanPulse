import * as grpc from '@grpc/grpc-js';
import * as protoLoader from '@grpc/proto-loader';
import path from 'path';
import { envConfig } from '../config/env.config';
import { logger } from '../utils/logger';

export class GrpcServerStub {
  private server: grpc.Server | null = null;

  /**
   * Prepared gRPC Server initialization stub for future RPC communication
   */
  public start(): void {
    const PROTO_PATH = path.resolve(__dirname, '../proto/realtime.proto');
    
    try {
      const packageDefinition = protoLoader.loadSync(PROTO_PATH, {
        keepCase: true,
        longs: String,
        enums: String,
        defaults: true,
        oneofs: true,
      });

      const protoDescriptor = grpc.loadPackageDefinition(packageDefinition) as any;
      const realtimeProto = protoDescriptor.urbanpulse.realtime;

      this.server = new grpc.Server();

      // RPC Implementation Stubs
      this.server.addService(realtimeProto.RealtimeService.service, {
        PublishTrafficEvent: (call: any, callback: any) => {
          logger.info('gRPC PublishTrafficEvent received (stub)', { req: call.request });
          callback(null, { success: true, message: 'Event received via gRPC', timestamp: Date.now() });
        },
        PublishRouteEvent: (call: any, callback: any) => {
          logger.info('gRPC PublishRouteEvent received (stub)', { req: call.request });
          callback(null, { success: true, message: 'Event received via gRPC', timestamp: Date.now() });
        },
        PublishNotification: (call: any, callback: any) => {
          logger.info('gRPC PublishNotification received (stub)', { req: call.request });
          callback(null, { success: true, message: 'Notification received via gRPC', timestamp: Date.now() });
        },
        GetPresenceSummary: (call: any, callback: any) => {
          logger.info('gRPC GetPresenceSummary received (stub)', { req: call.request });
          callback(null, { tenant_id: call.request.tenant_id, connected_users: 0, active_sockets: 0, active_navigations: 0 });
        },
      });

      const port = envConfig.grpcPort;
      this.server.bindAsync(`0.0.0.0:${port}`, grpc.ServerCredentials.createInsecure(), (err, boundPort) => {
        if (err) {
          logger.error('Failed to bind gRPC server stub', { error: err.message });
          return;
        }
        logger.info(`gRPC Server stub running on port ${boundPort}`);
      });

    } catch (err: any) {
      logger.warn('gRPC Server stub initialization skipped or proto file not loaded', { error: err.message });
    }
  }

  public stop(): void {
    if (this.server) {
      this.server.forceShutdown();
      logger.info('gRPC Server stub stopped');
    }
  }
}

export const grpcServerStub = new GrpcServerStub();
