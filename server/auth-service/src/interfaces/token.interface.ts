import { Document } from 'mongoose';
import { UserRole } from '../constants/roles.js';

export interface IJwtPayload {
  userId: string;
  tenantId: string;
  role: UserRole;
  sessionId: string;
  iat?: number;
  exp?: number;
}

export interface IRefreshToken {
  tokenId: string;
  sessionId: string;
  userId: string;
  tenantId: string;
  tokenHash: string;
  isRevoked: boolean;
  replacedByTokenId?: string;
  expiresAt: Date;
  createdAt: Date;
}

export interface IRefreshTokenDocument extends IRefreshToken, Document {}

export interface IPasswordHistory {
  userId: string;
  tenantId: string;
  passwordHash: string;
  createdAt: Date;
}

export interface IPasswordHistoryDocument extends IPasswordHistory, Document {}

export interface IPasswordResetToken {
  userId: string;
  tenantId: string;
  tokenHash: string;
  expiresAt: Date;
  used: boolean;
  createdAt: Date;
}

export interface IPasswordResetTokenDocument extends IPasswordResetToken, Document {}

export interface IEmailVerificationToken {
  userId: string;
  tenantId: string;
  tokenHash: string;
  expiresAt: Date;
  used: boolean;
  createdAt: Date;
}

export interface IEmailVerificationTokenDocument extends IEmailVerificationToken, Document {}
