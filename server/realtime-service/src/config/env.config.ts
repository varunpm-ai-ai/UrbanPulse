import dotenv from 'dotenv';
import path from 'path';

dotenv.config({ path: path.resolve(process.cwd(), '.env') });

export interface AppConfig {
  port: number;
  host: string;
  nodeEnv: string;
  jwtSecret: string;
  jwtAlgorithm: string;
  corsOrigin: string;
  socketPingIntervalMs: number;
  socketPingTimeoutMs: number;
  socketConnectTimeoutMs: number;
  socketMaxHttpBufferSize: number;
  rateLimitWindowMs: number;
  rateLimitMaxRequests: number;
  socketEventRateLimitPerSec: number;
  logLevel: string;
  redisEnabled: boolean;
  redisHost: string;
  redisPort: number;
  grpcPort: number;
}

export const envConfig: AppConfig = {
  port: parseInt(process.env.PORT || '4000', 10),
  host: process.env.HOST || '0.0.0.0',
  nodeEnv: process.env.NODE_ENV || 'development',
  jwtSecret: process.env.JWT_SECRET || 'urbanpulse_super_secret_jwt_key_2026_production_secure_phrase',
  jwtAlgorithm: process.env.JWT_ALGORITHM || 'HS256',
  corsOrigin: process.env.CORS_ORIGIN || '*',
  socketPingIntervalMs: parseInt(process.env.SOCKET_PING_INTERVAL_MS || '25000', 10),
  socketPingTimeoutMs: parseInt(process.env.SOCKET_PING_TIMEOUT_MS || '20000', 10),
  socketConnectTimeoutMs: parseInt(process.env.SOCKET_CONNECT_TIMEOUT_MS || '10000', 10),
  socketMaxHttpBufferSize: parseInt(process.env.SOCKET_MAX_HTTP_BUFFER_SIZE || '1048576', 10),
  rateLimitWindowMs: parseInt(process.env.RATE_LIMIT_WINDOW_MS || '60000', 10),
  rateLimitMaxRequests: parseInt(process.env.RATE_LIMIT_MAX_REQUESTS || '100', 10),
  socketEventRateLimitPerSec: parseInt(process.env.SOCKET_EVENT_RATE_LIMIT_PER_SEC || '50', 10),
  logLevel: process.env.LOG_LEVEL || 'info',
  redisEnabled: process.env.REDIS_ENABLED === 'true',
  redisHost: process.env.REDIS_HOST || '127.0.0.1',
  redisPort: parseInt(process.env.REDIS_PORT || '6379', 10),
  grpcPort: parseInt(process.env.GRPC_PORT || '50051', 10),
};
