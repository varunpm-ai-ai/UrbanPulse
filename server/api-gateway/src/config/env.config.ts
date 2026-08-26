import dotenv from 'dotenv';
import { z } from 'zod';

dotenv.config();

const envSchema = z.object({
  PORT: z.string().transform((val) => parseInt(val, 10)).default('5000'),
  NODE_ENV: z.enum(['development', 'production', 'test']).default('development'),
  MONGODB_URI: z.string().min(1, 'MongoDB connection URI is required'),
  JWT_SECRET: z.string().min(8, 'JWT_SECRET must be at least 8 characters long').default('urbanpulse_secret'),
  JWT_EXPIRES_IN: z.string().default('1d'),
  CORS_ORIGIN: z.string().default('*'),
  RATE_LIMIT_WINDOW_MS: z.string().transform((val) => parseInt(val, 10)).default('900000'),
  RATE_LIMIT_MAX: z.string().transform((val) => parseInt(val, 10)).default('100'),
  LOG_LEVEL: z.enum(['error', 'warn', 'info', 'http', 'debug']).default('info'),
  AUTH_SERVICE_GRPC_URL: z.string().default('localhost:50051'),
  ROUTING_SERVICE_GRPC_URL: z.string().default('localhost:50052'),
  MAP_SERVICE_GRPC_URL: z.string().default('localhost:50053'),
  REALTIME_SERVICE_GRPC_URL: z.string().default('localhost:50054'),
});

const mongoUri = process.env.MONGODB_URI || process.env.MongoDB_URI;

const envParseResult = envSchema.safeParse({
  ...process.env,
  MONGODB_URI: mongoUri,
});

if (!envParseResult.success) {
  console.error('❌ Environment validation failed on startup:');
  console.error(JSON.stringify(envParseResult.error.format(), null, 2));
  process.exit(1);
}

export const env = envParseResult.data;
