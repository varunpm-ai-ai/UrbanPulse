import { Request, Response } from 'express';
import { MetricsUtil } from '../utils/metrics.util';

export class HealthController {
  public static getHealth(_req: Request, res: Response): void {
    const resources = MetricsUtil.getResourceMetrics();

    res.status(200).json({
      status: 'UP',
      service: 'urbanpulse-realtime-service',
      timestamp: new Date().toISOString(),
      uptimeSeconds: resources.uptimeSeconds,
      memory: {
        totalMb: Math.round(resources.totalMemoryBytes / (1024 * 1024)),
        freeMb: Math.round(resources.freeMemoryBytes / (1024 * 1024)),
        usedPercentage: resources.memoryUsagePercentage,
      },
    });
  }
}
