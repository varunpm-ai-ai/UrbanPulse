import { Router } from 'express';
import { sessionController } from '../controllers/session.controller.js';
import { authenticate } from '../middlewares/auth.middleware.js';
import { validateRequest } from '../middlewares/validation.middleware.js';
import { sessionIdParamSchema } from '../validators/session.validator.js';

const router = Router();

router.use(authenticate);

router.get('/', sessionController.getSessions);
router.delete('/:id', validateRequest(sessionIdParamSchema), sessionController.revokeSession);
router.delete('/', sessionController.revokeAllSessions);

export default router;
