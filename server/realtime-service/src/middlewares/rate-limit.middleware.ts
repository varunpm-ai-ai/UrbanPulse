import rateLimit from 'express-rate-limit';
import { envConfig } from '../config/env.config';
import { CustomSocket } from '../types/socket.types';
import { RateLimitExceededError } from '../errors/validation.error';
import { logger } from '../utils/logger';

export const httpRateLimiter = rateLimit({
  windowMs: envConfig.rateLimitWindowMs,
  max: envConfig.rateLimitMaxRequests,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    status: 429,
    code: 'RATE_LIMIT_EXCEEDED',
    message: 'Too many HTTP requests from this IP address. Please try again later.',
  },
});

export class SocketRateLimiter {
  private static eventCounts: Map<string, { count: number; windowStart: number }> = new Map();

  /**
   * Enforces event rate limiting per socket connection to prevent flooding
   */
  public static checkRateLimit(socket: CustomSocket): void {
    const socketId = socket.id;
    const now = Date.now();
    const windowMs = 1000; // 1 second sliding window
    const maxEventsPerSec = envConfig.socketEventRateLimitPerSec;

    let record = SocketRateLimiter.eventCounts.get(socketId);

    if (!record || now - record.windowStart > windowMs) {
      record = { count: 1, windowStart: now };
      SocketRateLimiter.eventCounts.set(socketId, record);
      return;
    }

    record.count++;

    if (record.count > maxEventsPerSec) {
      logger.warn('Socket event rate limit exceeded (event flooding blocked)', {
        socketId,
        userId: socket.data.user?.userId,
        eventCount: record.count,
      });
      throw new RateLimitExceededError(`Socket event rate limit of ${maxEventsPerSec} events/sec exceeded.`);
    }
  }

  public static cleanupSocket(socketId: string): void {
    SocketRateLimiter.eventCounts.delete(socketId);
  }
}
