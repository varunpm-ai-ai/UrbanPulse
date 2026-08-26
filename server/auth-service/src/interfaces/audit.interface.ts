import { Document } from 'mongoose';
import { AuditAction } from '../constants/events.js';

export interface IAuditLog {
  tenantId?: string;
  userId?: string;
  action: AuditAction;
  ipAddress: string;
  userAgent: string;
  device?: string;
  metadata?: Record<string, any>;
  timestamp: Date;
}

export interface IAuditLogDocument extends IAuditLog, Document {}
