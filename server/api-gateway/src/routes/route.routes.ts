import { Router } from 'express';
import { RouteController } from '../controllers/route.controller.js';
import { RouteService } from '../services/route.service.js';
import { RoutingGrpcClient } from '../grpc/clients/routing.client.js';
import { RouteRepository } from '../repositories/route.repository.js';
import { env } from '../config/env.config.js';
import { validateRequest, calculateRouteSchema } from '../validators/index.js';
import { authMiddleware } from '../middlewares/auth.middleware.js';
import { asyncHandler } from '../utils/index.js';

export const createRouteRouter = (): Router => {
  const router = Router();
  const routingGrpcClient = new RoutingGrpcClient(env.ROUTING_SERVICE_GRPC_URL);
  const routeRepository = new RouteRepository();
  const routeService = new RouteService(routingGrpcClient, routeRepository);
  const routeController = new RouteController(routeService);

  router.post(
    '/',
    authMiddleware,
    validateRequest({ body: calculateRouteSchema }),
    asyncHandler(routeController.calculateRoute),
  );
  router.get('/history', authMiddleware, asyncHandler(routeController.getHistory));
  router.get('/saved', authMiddleware, asyncHandler(routeController.getSaved));

  return router;
};
