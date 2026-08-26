import mongoose, { Schema } from 'mongoose';
import { IRefreshTokenDocument } from '../interfaces/token.interface.js';

const refreshTokenSchema = new Schema<IRefreshTokenDocument>(
  {
    tokenId: {
      type: String,
      required: true,
      unique: true,
      index: true,
    },
    sessionId: {
      type: String,
      required: true,
      index: true,
    },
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
    isRevoked: {
      type: Boolean,
      default: false,
    },
    replacedByTokenId: {
      type: String,
      default: undefined,
    },
    expiresAt: {
      type: Date,
      required: true,
    },
  },
  {
    timestamps: true,
    toJSON: {
      transform(_doc, ret) {
        delete (ret as any).tokenHash;
        delete (ret as any).__v;
        return ret;
      },
    },
  }
);

refreshTokenSchema.index({ tenantId: 1, userId: 1 });
refreshTokenSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });

export const RefreshTokenModel = mongoose.model<IRefreshTokenDocument>(
  'RefreshToken',
  refreshTokenSchema,
  'refresh_tokens'
);
