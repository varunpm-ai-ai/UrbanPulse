import { Router } from 'express';
import { AuthController } from '../controllers/auth.controller.js';
import { AuthService } from '../services/auth.service.js';
import { AuthGrpcClient } from '../grpc/clients/auth.client.js';
import { env } from '../config/env.config.js';
import { validateRequest, loginSchema, registerSchema } from '../validators/index.js';
import { authMiddleware } from '../middlewares/auth.middleware.js';
import { asyncHandler } from '../utils/index.js';

export const createAuthRouter = (): Router => {
  const router = Router();
  const authGrpcClient = new AuthGrpcClient(env.AUTH_SERVICE_GRPC_URL);
  const authService = new AuthService(authGrpcClient);
  const authController = new AuthController(authService);

  router.post('/login', validateRequest({ body: loginSchema }), asyncHandler(authController.login));
  router.post('/register', validateRequest({ body: registerSchema }), asyncHandler(authController.register));
  router.post('/logout', authMiddleware, asyncHandler(authController.logout));

  return router;
};
