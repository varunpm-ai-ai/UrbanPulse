import { Document } from 'mongoose';

export enum TenantStatus {
  ACTIVE = 'ACTIVE',
  SUSPENDED = 'SUSPENDED',
  PENDING = 'PENDING',
}

export interface ITenant {
  tenantId: string;
  name: string;
  slug: string;
  logo?: string;
  status: TenantStatus;
  createdAt: Date;
  updatedAt: Date;
}

export interface ITenantDocument extends ITenant, Document {}
