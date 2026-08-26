import mongoose, { Schema } from 'mongoose';
import { ITenantDocument, TenantStatus } from '../interfaces/tenant.interface.js';

const tenantSchema = new Schema<ITenantDocument>(
  {
    tenantId: {
      type: String,
      required: true,
      unique: true,
      index: true,
      trim: true,
    },
    name: {
      type: String,
      required: true,
      trim: true,
    },
    slug: {
      type: String,
      required: true,
      unique: true,
      index: true,
      lowercase: true,
      trim: true,
    },
    logo: {
      type: String,
      default: undefined,
    },
    status: {
      type: String,
      enum: Object.values(TenantStatus),
      default: TenantStatus.ACTIVE,
      index: true,
    },
  },
  {
    timestamps: true,
    toJSON: {
      transform(_doc, ret) {
        delete (ret as any).__v;
        return ret;
      },
    },
  }
);

tenantSchema.index({ createdAt: -1 });

export const TenantModel = mongoose.model<ITenantDocument>('Tenant', tenantSchema, 'tenants');
