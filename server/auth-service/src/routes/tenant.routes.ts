import { Router } from 'express';
import { tenantController } from '../controllers/tenant.controller.js';
import { authenticate } from '../middlewares/auth.middleware.js';

const router = Router();

router.use(authenticate);
router.get('/current', tenantController.getTenantDetails);

export default router;
