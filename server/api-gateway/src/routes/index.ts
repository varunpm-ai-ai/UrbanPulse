import { Router } from 'express';
import { createHealthRouter } from './health.routes.js';
import { createAuthRouter } from './auth.routes.js';
import { createUserRouter } from './user.routes.js';
import { createRouteRouter } from './route.routes.js';
import { createMapRouter } from './map.routes.js';
import { createRoutingRouter } from './routing.routes.js';
import { createTrafficRouter } from './traffic.routes.js';

export const createApiRouter = (): Router => {
  const router = Router();

  // Root level health check endpoint
  router.use('/', createHealthRouter());

  const mapRouter = createMapRouter();
  const routingRouter = createRoutingRouter();
  const trafficRouter = createTrafficRouter();

  // Mount at root level for client endpoints (/map, /routing, /traffic)
  router.use('/map', mapRouter);
  router.use('/routing', routingRouter);
  router.use('/traffic', trafficRouter);

  // API v1 routes
  const apiV1 = Router();
  apiV1.use('/auth', createAuthRouter());
  apiV1.use('/users', createUserRouter());
  apiV1.use('/routes', createRouteRouter());
  apiV1.use('/map', mapRouter);
  apiV1.use('/routing', routingRouter);
  apiV1.use('/traffic', trafficRouter);

  router.use('/api/v1', apiV1);

  return router;
};
