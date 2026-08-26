import { sessionRepository } from '../repositories/session.repository.js';
import { refreshTokenRepository } from '../repositories/refreshToken.repository.js';
import { ISessionDocument } from '../interfaces/session.interface.js';
import { NotFoundError } from '../errors/AppError.js';
import { auditService } from './audit.service.js';
import { AuditAction } from '../constants/events.js';

export class SessionService {
  public async getActiveSessions(tenantId: string, userId: string): Promise<ISessionDocument[]> {
    return sessionRepository.findActiveSessionsByUser(tenantId, userId);
  }

  public async revokeSpecificSession(
    tenantId: string,
    userId: string,
    targetSessionId: string,
    reqContext: { ipAddress: string; userAgent: string }
  ): Promise<void> {
    const session = await sessionRepository.findBySessionId(tenantId, targetSessionId);
    if (!session || session.userId !== userId) {
      throw new NotFoundError('Session not found or already invalidated');
    }

    await sessionRepository.invalidateSession(tenantId, targetSessionId);
    await refreshTokenRepository.revokeAllSessionTokens(targetSessionId);

    await auditService.log({
      tenantId,
      userId,
      action: AuditAction.USER_LOGOUT_SPECIFIC_SESSION,
      ipAddress: reqContext.ipAddress,
      userAgent: reqContext.userAgent,
      metadata: { revokedSessionId: targetSessionId },
    });
  }

  public async revokeAllSessions(
    tenantId: string,
    userId: string,
    reqContext: { ipAddress: string; userAgent: string }
  ): Promise<void> {
    await sessionRepository.invalidateAllUserSessions(tenantId, userId);
    await refreshTokenRepository.revokeAllUserTokens(tenantId, userId);

    await auditService.log({
      tenantId,
      userId,
      action: AuditAction.USER_LOGOUT_ALL_SESSIONS,
      ipAddress: reqContext.ipAddress,
      userAgent: reqContext.userAgent,
    });
  }
}

export const sessionService = new SessionService();
