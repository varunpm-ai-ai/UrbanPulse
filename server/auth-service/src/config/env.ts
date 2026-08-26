import dotenv from 'dotenv';
import { z } from 'zod';

dotenv.config();

const envSchema = z.object({
  NODE_ENV: z.enum(['development', 'production', 'test']).default('development'),
  PORT: z.string().transform((val) => parseInt(val, 10)).default('5001'),
  GRPC_PORT: z.string().transform((val) => parseInt(val, 10)).default('50051'),
  APP_NAME: z.string().default('UrbanPulse-Auth-Service'),
  
  MONGODB_URI: z.string().min(1, 'MONGODB_URI is required'),

  JWT_ACCESS_SECRET: z.string().min(32, 'JWT_ACCESS_SECRET must be at least 32 characters'),
  JWT_REFRESH_SECRET: z.string().min(32, 'JWT_REFRESH_SECRET must be at least 32 characters'),
  JWT_ACCESS_EXPIRATION: z.string().default('15m'),
  JWT_REFRESH_EXPIRATION: z.string().default('7d'),

  COOKIE_SECRET: z.string().min(16, 'COOKIE_SECRET must be at least 16 characters'),
  COOKIE_DOMAIN: z.string().default('localhost'),
  COOKIE_SECURE: z.string().transform((val) => val === 'true').default('false'),

  BCRYPT_SALT_ROUNDS: z.string().transform((val) => parseInt(val, 10)).default('12'),
  MAX_FAILED_LOGIN_ATTEMPTS: z.string().transform((val) => parseInt(val, 10)).default('5'),
  ACCOUNT_LOCKOUT_DURATION_MINUTES: z.string().transform((val) => parseInt(val, 10)).default('15'),
  PASSWORD_HISTORY_LIMIT: z.string().transform((val) => parseInt(val, 10)).default('5'),

  REDIS_HOST: z.string().default('127.0.0.1'),
  REDIS_PORT: z.string().transform((val) => parseInt(val, 10)).default('6379'),
  REDIS_PASSWORD: z.string().optional().default(''),
  REDIS_ENABLED: z.string().transform((val) => val === 'true').default('false'),
});

const _env = envSchema.safeParse(process.env);

if (!_env.success) {
  console.error('❌ Invalid environment variables configuration:', _env.error.format());
  throw new Error('Invalid environment variables');
}

export const env = _env.data;
