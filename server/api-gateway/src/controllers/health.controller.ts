import { Request, Response } from 'express';
import { IHealthService } from '../interfaces/services/health-service.interface.js';
import { ResponseFormatter } from '../utils/index.js';
import { HttpStatusCode } from '../constants/index.js';

export class HealthController {
  constructor(private readonly healthService: IHealthService) {}

  public getHealth = async (_req: Request, res: Response): Promise<void> => {
    const status = await this.healthService.getHealthStatus();
    ResponseFormatter.success(
      res,
      status,
      'UrbanPulse API Gateway is healthy',
      HttpStatusCode.OK,
    );
  };
}
