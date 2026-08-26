import { Router } from 'express';
import { authController } from '../controllers/auth.controller.js';
import { validateRequest } from '../middlewares/validation.middleware.js';
import { authenticate } from '../middlewares/auth.middleware.js';
import { authorize } from '../middlewares/rbac.middleware.js';
import { sanitizePayload } from '../middlewares/sanitize.middleware.js';
import { UserRole } from '../constants/roles.js';
import {
  registerTenantSchema,
  loginSchema,
  registerUserSchema,
  changePasswordSchema,
  forgotPasswordSchema,
  resetPasswordSchema,
  refreshTokenSchema,
} from '../validators/auth.validator.js';
import {
  loginRateLimiter,
  registerRateLimiter,
  passwordResetRateLimiter,
  refreshTokenRateLimiter,
} from '../middlewares/rateLimiter.middleware.js';

const router = Router();

// Public Authentication & Tenant Registration Endpoints
router.post(
  '/register-tenant',
  registerRateLimiter,
  sanitizePayload,
  validateRequest(registerTenantSchema),
  authController.registerTenant
);

router.post(
  '/login',
  loginRateLimiter,
  sanitizePayload,
  validateRequest(loginSchema),
  authController.login
);

router.post(
  '/refresh',
  refreshTokenRateLimiter,
  validateRequest(refreshTokenSchema),
  authController.refreshToken
);

router.post('/logout', authController.logout);

router.post(
  '/forgot-password',
  passwordResetRateLimiter,
  sanitizePayload,
  validateRequest(forgotPasswordSchema),
  authController.forgotPassword
);

router.post(
  '/reset-password',
  passwordResetRateLimiter,
  sanitizePayload,
  validateRequest(resetPasswordSchema),
  authController.resetPassword
);

// Protected Authentication Endpoints
router.get('/me', authenticate, authController.getCurrentUser);

router.post(
  '/register',
  authenticate,
  authorize([UserRole.SUPER_ADMIN, UserRole.TENANT_ADMIN, UserRole.MANAGER]),
  sanitizePayload,
  validateRequest(registerUserSchema),
  authController.registerUser
);

router.post(
  '/change-password',
  authenticate,
  sanitizePayload,
  validateRequest(changePasswordSchema),
  authController.changePassword
);

export default router;
