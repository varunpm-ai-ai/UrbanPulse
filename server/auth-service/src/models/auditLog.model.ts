import mongoose, { Schema } from 'mongoose';
import { IAuditLogDocument } from '../interfaces/audit.interface.js';
import { AuditAction } from '../constants/events.js';

const auditLogSchema = new Schema<IAuditLogDocument>(
  {
    tenantId: {
      type: String,
      index: true,
      default: undefined,
    },
    userId: {
      type: String,
      index: true,
      default: undefined,
    },
    action: {
      type: String,
      enum: Object.values(AuditAction),
      required: true,
      index: true,
    },
    ipAddress: {
      type: String,
      required: true,
    },
    userAgent: {
      type: String,
      required: true,
    },
    device: {
      type: String,
      default: 'Unknown Device',
    },
    metadata: {
      type: Schema.Types.Mixed,
      default: {},
    },
    timestamp: {
      type: Date,
      default: Date.now,
      index: true,
    },
  },
  {
    timestamps: false,
    toJSON: {
      transform(_doc, ret) {
        delete (ret as any).__v;
        return ret;
      },
    },
  }
);

auditLogSchema.index({ tenantId: 1, timestamp: -1 });
auditLogSchema.index({ userId: 1, timestamp: -1 });

export const AuditLogModel = mongoose.model<IAuditLogDocument>('AuditLog', auditLogSchema, 'audit_logs');
