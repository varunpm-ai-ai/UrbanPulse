import { Document } from 'mongoose';

export interface ISession {
  sessionId: string;
  userId: string;
  tenantId: string;
  device: string;
  ipAddress: string;
  userAgent: string;
  isRememberMe: boolean;
  isValid: boolean;
  loginTime: Date;
  lastActiveAt: Date;
  expiresAt: Date;
}

export interface ISessionDocument extends ISession, Document {}
