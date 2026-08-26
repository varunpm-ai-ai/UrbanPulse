import { Response } from 'express';
import { AuthenticatedRequest } from '../middlewares/auth.middleware';
import { MetricsService } from '../services/metrics.service';

export class StatisticsController {
  public static getStatistics(_req: AuthenticatedRequest, res: Response): void {
    const stats = MetricsService.getSystemStatistics();
    res.status(200).json(stats);
  }
}
