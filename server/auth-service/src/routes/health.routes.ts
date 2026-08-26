import { Router, Request, Response } from 'express';
import mongoose from 'mongoose';
import { ApiResponse } from '../utils/apiResponse.js';
import { HttpStatusCode } from '../constants/http.js';

const router = Router();

router.get('/', (_req: Request, res: Response) => {
  const dbState = mongoose.connection.readyState;
  const dbStatus = dbState === 1 ? 'connected' : dbState === 2 ? 'connecting' : 'disconnected';

  ApiResponse.success(
    res,
    'UrbanPulse Auth Service is healthy',
    {
      service: 'urbanpulse-auth-service',
      uptimeSeconds: Math.floor(process.uptime()),
      database: dbStatus,
      timestamp: new Date().toISOString(),
    },
    HttpStatusCode.OK
  );
});

export default router;
