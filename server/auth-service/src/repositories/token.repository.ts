import { PasswordResetTokenModel } from '../models/passwordResetToken.model.js';
import { EmailVerificationTokenModel } from '../models/emailVerificationToken.model.js';
import {
  IPasswordResetTokenDocument,
  IEmailVerificationTokenDocument,
} from '../interfaces/token.interface.js';

export class TokenRepository {
  // Password Reset Tokens
  public async createPasswordResetToken(
    tenantId: string,
    userId: string,
    tokenHash: string,
    expiresAt: Date
  ): Promise<IPasswordResetTokenDocument> {
    // Invalidate previous active tokens for this user
    await PasswordResetTokenModel.updateMany({ tenantId, userId, used: false }, { used: true });
    return PasswordResetTokenModel.create({ tenantId, userId, tokenHash, expiresAt });
  }

  public async findPasswordResetToken(tokenHash: string): Promise<IPasswordResetTokenDocument | null> {
    return PasswordResetTokenModel.findOne({ tokenHash, used: false, expiresAt: { $gt: new Date() } });
  }

  public async markPasswordResetTokenUsed(tokenHash: string): Promise<void> {
    await PasswordResetTokenModel.updateOne({ tokenHash }, { used: true });
  }

  // Email Verification Tokens
  public async createEmailVerificationToken(
    tenantId: string,
    userId: string,
    tokenHash: string,
    expiresAt: Date
  ): Promise<IEmailVerificationTokenDocument> {
    await EmailVerificationTokenModel.updateMany({ tenantId, userId, used: false }, { used: true });
    return EmailVerificationTokenModel.create({ tenantId, userId, tokenHash, expiresAt });
  }

  public async findEmailVerificationToken(tokenHash: string): Promise<IEmailVerificationTokenDocument | null> {
    return EmailVerificationTokenModel.findOne({ tokenHash, used: false, expiresAt: { $gt: new Date() } });
  }

  public async markEmailVerificationTokenUsed(tokenHash: string): Promise<void> {
    await EmailVerificationTokenModel.updateOne({ tokenHash }, { used: true });
  }
}

export const tokenRepository = new TokenRepository();
