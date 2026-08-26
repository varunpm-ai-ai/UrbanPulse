import path from 'path';
import { fileURLToPath } from 'url';
import * as grpc from '@grpc/grpc-js';
import * as protoLoader from '@grpc/proto-loader';
import { JwtUtils } from '../utils/jwt.js';
import { sessionRepository } from '../repositories/session.repository.js';
import { tenantRepository } from '../repositories/tenant.repository.js';
import { userRepository } from '../repositories/user.repository.js';
import { logger } from '../utils/logger.js';
import { TenantStatus } from '../interfaces/tenant.interface.js';
import { UserStatus } from '../interfaces/user.interface.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PROTO_PATH = path.resolve(__dirname, '../../proto/auth.proto');

const packageDefinition = protoLoader.loadSync(PROTO_PATH, {
  keepCase: true,
  longs: String,
  enums: String,
  defaults: true,
  oneofs: true,
});

const protoDescriptor = grpc.loadPackageDefinition(packageDefinition) as any;
const authProto = protoDescriptor.urbanpulse.auth.v1;

export class AuthGrpcServer {
  private server: grpc.Server;

  constructor() {
    this.server = new grpc.Server();
    this.setupServices();
  }

  private setupServices(): void {
    this.server.addService(authProto.AuthService.service, {
      validateToken: this.validateToken,
      getUserPermissions: this.getUserPermissions,
      verifyTenant: this.verifyTenant,
    });
  }

  private validateToken = async (call: any, callback: any): Promise<void> => {
    try {
      const { accessToken } = call.request;
      if (!accessToken) {
        return callback(null, { isValid: false, errorMessage: 'Access token missing' });
      }

      const payload = JwtUtils.verifyAccessToken(accessToken);
      const session = await sessionRepository.findBySessionId(payload.tenantId, payload.sessionId);

      if (!session || !session.isValid || session.expiresAt < new Date()) {
        return callback(null, { isValid: false, errorMessage: 'Session invalid or expired' });
      }

      const user = await userRepository.findById(payload.tenantId, payload.userId);
      if (!user || user.status !== UserStatus.ACTIVE) {
        return callback(null, { isValid: false, errorMessage: 'User account inactive' });
      }

      return callback(null, {
        isValid: true,
        userId: payload.userId,
        tenantId: payload.tenantId,
        role: payload.role,
        sessionId: payload.sessionId,
      });
    } catch (err: any) {
      return callback(null, { isValid: false, errorMessage: err.message || 'Token verification failed' });
    }
  };

  private getUserPermissions = async (call: any, callback: any): Promise<void> => {
    try {
      const { userId, tenantId } = call.request;
      const user = await userRepository.findById(tenantId, userId);

      if (!user) {
        return callback({ code: grpc.status.NOT_FOUND, details: 'User not found' });
      }

      return callback(null, {
        userId,
        tenantId,
        role: user.role,
        permissions: [`role:${user.role}`],
      });
    } catch (err: any) {
      return callback({ code: grpc.status.INTERNAL, details: err.message });
    }
  };

  private verifyTenant = async (call: any, callback: any): Promise<void> => {
    try {
      const { tenantId } = call.request;
      const tenant = await tenantRepository.findByTenantId(tenantId);

      if (!tenant) {
        return callback(null, { exists: false, isActive: false });
      }

      return callback(null, {
        exists: true,
        isActive: tenant.status === TenantStatus.ACTIVE,
        name: tenant.name,
        slug: tenant.slug,
      });
    } catch (err: any) {
      return callback({ code: grpc.status.INTERNAL, details: err.message });
    }
  };

  public start(port: number): void {
    const bindAddress = `0.0.0.0:${port}`;
    this.server.bindAsync(bindAddress, grpc.ServerCredentials.createInsecure(), (err, portBound) => {
      if (err) {
        logger.error('Failed to bind gRPC server:', err);
        return;
      }
      logger.info(`⚡ gRPC Server running on port ${portBound}`);
    });
  }

  public shutdown(): Promise<void> {
    return new Promise((resolve) => {
      this.server.tryShutdown(() => {
        logger.info('gRPC Server stopped gracefully');
        resolve();
      });
    });
  }
}
