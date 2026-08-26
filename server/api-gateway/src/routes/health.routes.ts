import { Router } from 'express';
import { HealthController } from '../controllers/health.controller.js';
import { HealthService } from '../services/health.service.js';
import { asyncHandler } from '../utils/index.js';

export const createHealthRouter = (): Router => {
  const router = Router();
  const healthService = new HealthService();
  const healthController = new HealthController(healthService);

  router.get('/health', asyncHandler(healthController.getHealth));
  router.get('/api/v1/health', asyncHandler(healthController.getHealth));

  return router;
};
