import { auditLogRepository } from '../repositories/auditLog.repository.js';
import { AuditAction } from '../constants/events.js';
import { logger } from '../utils/logger.js';

export interface ILogAuditEventParams {
  tenantId?: string;
  userId?: string;
  action: AuditAction;
  ipAddress: string;
  userAgent: string;
  device?: string;
  metadata?: Record<string, any>;
}

export class AuditService {
  /**
   * Records a security event asynchronously without blocking the primary request execution.
   */
  public async log(params: ILogAuditEventParams): Promise<void> {
    try {
      await auditLogRepository.create({
        tenantId: params.tenantId,
        userId: params.userId,
        action: params.action,
        ipAddress: params.ipAddress || '0.0.0.0',
        userAgent: params.userAgent || 'Unknown',
        device: params.device || 'Unknown Device',
        metadata: params.metadata || {},
        timestamp: new Date(),
      });
    } catch (error) {
      // Audit logging failures must never crash runtime business operations
      logger.error('Failed to write audit log entry:', error);
    }
  }
}

export const auditService = new AuditService();
