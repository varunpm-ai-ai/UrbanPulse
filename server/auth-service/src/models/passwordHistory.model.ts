import mongoose, { Schema } from 'mongoose';
import { IPasswordHistoryDocument } from '../interfaces/token.interface.js';

const passwordHistorySchema = new Schema<IPasswordHistoryDocument>(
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
    passwordHash: {
      type: String,
      required: true,
    },
  },
  {
    timestamps: { createdAt: true, updatedAt: false },
    toJSON: {
      transform(_doc, ret) {
        delete (ret as any).passwordHash;
        delete (ret as any).__v;
        return ret;
      },
    },
  }
);

passwordHistorySchema.index({ tenantId: 1, userId: 1, createdAt: -1 });

export const PasswordHistoryModel = mongoose.model<IPasswordHistoryDocument>(
  'PasswordHistory',
  passwordHistorySchema,
  'password_history'
);
