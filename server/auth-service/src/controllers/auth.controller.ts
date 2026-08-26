import { Request, Response, NextFunction } from 'express';
import { authService, IRequestContext } from '../services/auth.service.js';
import { userRepository } from '../repositories/user.repository.js';
import { tenantRepository } from '../repositories/tenant.repository.js';
import { ApiResponse } from '../utils/apiResponse.js';
import { HttpStatusCode } from '../constants/http.js';
import {
  REFRESH_TOKEN_COOKIE_NAME,
  getRefreshTokenCookieOptions,
  getClearCookieOptions,
} from '../config/cookie.js';
import { UnauthorizedError, NotFoundError } from '../errors/AppError.js';

export class AuthController {
  private getRequestContext(req: Request): IRequestContext {
    return {
      ipAddress: String(req.headers['x-forwarded-for'] || req.ip || '127.0.0.1'),
      userAgent: String(req.headers['user-agent'] || 'Unknown'),
      device: String(req.headers['x-device-info'] || 'Browser/API Client'),
    };
  }

  public registerTenant = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const ctx = this.getRequestContext(req);
      const { tenant, admin } = await authService.registerTenant(req.body, ctx);

      ApiResponse.success(
        res,
        'Tenant and primary admin created successfully',
        {
          tenant: {
            tenantId: tenant.tenantId,
            name: tenant.name,
            slug: tenant.slug,
            logo: tenant.logo,
            status: tenant.status,
            createdAt: tenant.createdAt,
          },
          admin: {
            id: admin._id,
            name: admin.name,
            email: admin.email,
            role: admin.role,
          },
        },
        HttpStatusCode.CREATED
      );
    } catch (error) {
      next(error);
    }
  };

  public login = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const ctx = this.getRequestContext(req);
      const result = await authService.login(req.body, ctx);

      // Set Refresh Token in Secure HTTP-only Signed Cookie
      res.cookie(REFRESH_TOKEN_COOKIE_NAME, result.refreshToken, getRefreshTokenCookieOptions());

      ApiResponse.success(
        res,
        'Login successful',
        {
          user: {
            id: result.user._id,
            name: result.user.name,
            email: result.user.email,
            role: result.user.role,
            tenantId: result.user.tenantId,
          },
          tenant: {
            tenantId: result.tenant.tenantId,
            name: result.tenant.name,
            slug: result.tenant.slug,
          },
          accessToken: result.accessToken,
          sessionId: result.session.sessionId,
        },
        HttpStatusCode.OK
      );
    } catch (error) {
      next(error);
    }
  };

  public registerUser = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const ctx = this.getRequestContext(req);
      const user = await authService.registerUser(req.body, ctx);

      ApiResponse.success(
        res,
        'User registered successfully',
        {
          user: {
            id: user._id,
            tenantId: user.tenantId,
            name: user.name,
            email: user.email,
            role: user.role,
            status: user.status,
            createdAt: user.createdAt,
          },
        },
        HttpStatusCode.CREATED
      );
    } catch (error) {
      next(error);
    }
  };

  public refreshToken = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const ctx = this.getRequestContext(req);

      // Extract from signed cookie first, fallback to request body
      const rawRefreshToken = req.signedCookies[REFRESH_TOKEN_COOKIE_NAME] || req.body?.refreshToken;

      if (!rawRefreshToken) {
        throw new UnauthorizedError('Refresh token required');
      }

      const { accessToken, refreshToken: newRefreshToken } = await authService.refreshTokens(rawRefreshToken, ctx);

      // Update signed cookie with rotated refresh token
      res.cookie(REFRESH_TOKEN_COOKIE_NAME, newRefreshToken, getRefreshTokenCookieOptions());

      ApiResponse.success(
        res,
        'Tokens refreshed successfully',
        { accessToken },
        HttpStatusCode.OK
      );
    } catch (error) {
      res.clearCookie(REFRESH_TOKEN_COOKIE_NAME, getClearCookieOptions());
      next(error);
    }
  };

  public logout = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const ctx = this.getRequestContext(req);
      const rawRefreshToken = req.signedCookies[REFRESH_TOKEN_COOKIE_NAME] || req.body?.refreshToken;

      if (rawRefreshToken) {
        await authService.logout(rawRefreshToken, ctx);
      }

      res.clearCookie(REFRESH_TOKEN_COOKIE_NAME, getClearCookieOptions());

      ApiResponse.success(res, 'Logged out successfully', null, HttpStatusCode.OK);
    } catch (error) {
      res.clearCookie(REFRESH_TOKEN_COOKIE_NAME, getClearCookieOptions());
      next(error);
    }
  };

  public getCurrentUser = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      if (!req.user) {
        throw new UnauthorizedError('Unauthorized');
      }

      const user = await userRepository.findById(req.user.tenantId, req.user.userId);
      if (!user) {
        throw new NotFoundError('User profile not found');
      }

      const tenant = await tenantRepository.findByTenantId(req.user.tenantId);

      ApiResponse.success(
        res,
        'Current user profile retrieved',
        {
          user: {
            id: user._id,
            tenantId: user.tenantId,
            name: user.name,
            email: user.email,
            role: user.role,
            status: user.status,
            emailVerified: user.emailVerified,
            lastLoginAt: user.lastLoginAt,
            createdAt: user.createdAt,
          },
          tenant: tenant
            ? {
                tenantId: tenant.tenantId,
                name: tenant.name,
                slug: tenant.slug,
                logo: tenant.logo,
                status: tenant.status,
              }
            : null,
          sessionId: req.user.sessionId,
        },
        HttpStatusCode.OK
      );
    } catch (error) {
      next(error);
    }
  };

  public changePassword = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      if (!req.user) {
        throw new UnauthorizedError('Unauthorized');
      }

      const ctx = this.getRequestContext(req);
      const { currentPassword, newPassword } = req.body;

      await authService.changePassword(req.user.tenantId, req.user.userId, currentPassword, newPassword, ctx);

      res.clearCookie(REFRESH_TOKEN_COOKIE_NAME, getClearCookieOptions());

      ApiResponse.success(
        res,
        'Password changed successfully. All active sessions have been terminated. Please log in again.',
        null,
        HttpStatusCode.OK
      );
    } catch (error) {
      next(error);
    }
  };

  public forgotPassword = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const ctx = this.getRequestContext(req);
      const { tenantSlug, email } = req.body;

      const resetToken = await authService.forgotPassword(tenantSlug, email, ctx);

      // Return generic message to prevent email enumeration attacks
      ApiResponse.success(
        res,
        'If an account matches those credentials, a password reset token has been dispatched.',
        process.env.NODE_ENV !== 'production' ? { debugResetToken: resetToken } : undefined,
        HttpStatusCode.OK
      );
    } catch (error) {
      next(error);
    }
  };

  public resetPassword = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const ctx = this.getRequestContext(req);
      const { token, newPassword } = req.body;

      await authService.resetPassword(token, newPassword, ctx);

      res.clearCookie(REFRESH_TOKEN_COOKIE_NAME, getClearCookieOptions());

      ApiResponse.success(
        res,
        'Password reset successfully. All active sessions have been terminated. Please log in.',
        null,
        HttpStatusCode.OK
      );
    } catch (error) {
      next(error);
    }
  };
}

export const authController = new AuthController();
