import { PasswordHistoryModel } from '../models/passwordHistory.model.js';
import { IPasswordHistoryDocument } from '../interfaces/token.interface.js';

export class PasswordHistoryRepository {
  public async add(tenantId: string, userId: string, passwordHash: string): Promise<IPasswordHistoryDocument> {
    return PasswordHistoryModel.create({ tenantId, userId, passwordHash });
  }

  public async getRecentPasswords(
    tenantId: string,
    userId: string,
    limit: number
  ): Promise<IPasswordHistoryDocument[]> {
    return PasswordHistoryModel.find({ tenantId, userId }).sort({ createdAt: -1 }).limit(limit);
  }
}

export const passwordHistoryRepository = new PasswordHistoryRepository();
