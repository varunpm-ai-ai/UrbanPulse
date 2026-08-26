import { Request, Response, NextFunction } from 'express';
import { sessionService } from '../services/session.service.js';
import { ApiResponse } from '../utils/apiResponse.js';
import { HttpStatusCode } from '../constants/http.js';
import { UnauthorizedError } from '../errors/AppError.js';
import { REFRESH_TOKEN_COOKIE_NAME, getClearCookieOptions } from '../config/cookie.js';

export class SessionController {
  public getSessions = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      if (!req.user) {
        throw new UnauthorizedError('Unauthorized');
      }

      const sessions = await sessionService.getActiveSessions(req.user.tenantId, req.user.userId);

      const formattedSessions = sessions.map((sess) => ({
        sessionId: sess.sessionId,
        device: sess.device,
        ipAddress: sess.ipAddress,
        userAgent: sess.userAgent,
        loginTime: sess.loginTime,
        lastActiveAt: sess.lastActiveAt,
        isCurrent: sess.sessionId === req.user?.sessionId,
      }));

      ApiResponse.success(res, 'Active sessions retrieved', formattedSessions, HttpStatusCode.OK);
    } catch (error) {
      next(error);
    }
  };

  public revokeSession = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      if (!req.user) {
        throw new UnauthorizedError('Unauthorized');
      }

      const targetSessionId: string = String(req.params.id);
      const ipAddress: string = String(req.headers['x-forwarded-for'] || req.ip || '127.0.0.1');
      const userAgent: string = String(req.headers['user-agent'] || 'Unknown');

      await sessionService.revokeSpecificSession(req.user.tenantId, req.user.userId, targetSessionId, {
        ipAddress,
        userAgent,
      });

      // If user revoked their current session, clear refresh cookie
      if (targetSessionId === req.user.sessionId) {
        res.clearCookie(REFRESH_TOKEN_COOKIE_NAME, getClearCookieOptions());
      }

      ApiResponse.success(res, `Session '${targetSessionId}' revoked successfully`, null, HttpStatusCode.OK);
    } catch (error) {
      next(error);
    }
  };

  public revokeAllSessions = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      if (!req.user) {
        throw new UnauthorizedError('Unauthorized');
      }

      const ipAddress: string = String(req.headers['x-forwarded-for'] || req.ip || '127.0.0.1');
      const userAgent: string = String(req.headers['user-agent'] || 'Unknown');

      await sessionService.revokeAllSessions(req.user.tenantId, req.user.userId, {
        ipAddress,
        userAgent,
      });

      res.clearCookie(REFRESH_TOKEN_COOKIE_NAME, getClearCookieOptions());

      ApiResponse.success(
        res,
        'All active sessions have been revoked. Please log in again.',
        null,
        HttpStatusCode.OK
      );
    } catch (error) {
      next(error);
    }
  };
}

export const sessionController = new SessionController();
