import mongoose, { Schema } from 'mongoose';
import { IEmailVerificationTokenDocument } from '../interfaces/token.interface.js';

const emailVerificationTokenSchema = new Schema<IEmailVerificationTokenDocument>(
  {
    userId: {
      type: String,
      required: true,
      index: true,
    },
    tenantId: {
      type: String,
      required: true,
      index: true,
    },
    tokenHash: {
      type: String,
      required: true,
      unique: true,
      index: true,
    },
    expiresAt: {
      type: Date,
      required: true,
    },
    used: {
      type: Boolean,
      default: false,
    },
  },
  {
    timestamps: { createdAt: true, updatedAt: false },
  }
);

emailVerificationTokenSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });

export const EmailVerificationTokenModel = mongoose.model<IEmailVerificationTokenDocument>(
  'EmailVerificationToken',
  emailVerificationTokenSchema,
  'email_verification_tokens'
);
