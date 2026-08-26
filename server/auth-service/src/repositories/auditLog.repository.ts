import { AuditLogModel } from '../models/auditLog.model.js';
import { IAuditLog, IAuditLogDocument } from '../interfaces/audit.interface.js';

export class AuditLogRepository {
  public async create(logData: Partial<IAuditLog>): Promise<IAuditLogDocument> {
    return AuditLogModel.create(logData);
  }

  public async findByTenant(tenantId: string, limit: number = 100): Promise<IAuditLogDocument[]> {
    return AuditLogModel.find({ tenantId }).sort({ timestamp: -1 }).limit(limit);
  }

  public async findByUser(tenantId: string, userId: string, limit: number = 100): Promise<IAuditLogDocument[]> {
    return AuditLogModel.find({ tenantId, userId }).sort({ timestamp: -1 }).limit(limit);
  }
}

export const auditLogRepository = new AuditLogRepository();
