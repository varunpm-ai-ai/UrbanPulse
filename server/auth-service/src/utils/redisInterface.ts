import { logger } from './logger.js';

export interface IRedisCache {
  get(key: string): Promise<string | null>;
  set(key: string, value: string, ttlSeconds?: number): Promise<void>;
  del(key: string): Promise<void>;
  exists(key: string): Promise<boolean>;
}

/**
 * Memory-backed fallback implementation of RedisCache interface.
 * Can be swapped seamlessly with an actual ioredis / redis client instance when REDIS_ENABLED=true.
 */
class InMemoryCache implements IRedisCache {
  private store: Map<string, { value: string; expiresAt?: number }> = new Map();

  public async get(key: string): Promise<string | null> {
    const entry = this.store.get(key);
    if (!entry) return null;
    if (entry.expiresAt && Date.now() > entry.expiresAt) {
      this.store.delete(key);
      return null;
    }
    return entry.value;
  }

  public async set(key: string, value: string, ttlSeconds?: number): Promise<void> {
    const expiresAt = ttlSeconds ? Date.now() + ttlSeconds * 1000 : undefined;
    this.store.set(key, { value, expiresAt });
  }

  public async del(key: string): Promise<void> {
    this.store.delete(key);
  }

  public async exists(key: string): Promise<boolean> {
    const val = await this.get(key);
    return val !== null;
  }
}

export class RedisCacheManager {
  private static instance: IRedisCache;

  public static getInstance(): IRedisCache {
    if (!RedisCacheManager.instance) {
      logger.info('Initializing Cache Manager (Prepared Redis Interface)');
      RedisCacheManager.instance = new InMemoryCache();
    }
    return RedisCacheManager.instance;
  }
}

export const redisCache = RedisCacheManager.getInstance();
