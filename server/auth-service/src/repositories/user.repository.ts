import { UserModel } from '../models/user.model.js';
import { IUser, IUserDocument, UserStatus } from '../interfaces/user.interface.js';
import { env } from '../config/env.js';

export class UserRepository {
  public async create(userData: Partial<IUser>): Promise<IUserDocument> {
    return UserModel.create(userData);
  }

  public async findByEmail(tenantId: string, email: string): Promise<IUserDocument | null> {
    return UserModel.findOne({ tenantId, email: email.toLowerCase() });
  }

  public async findById(tenantId: string, userId: string): Promise<IUserDocument | null> {
    return UserModel.findOne({ tenantId, _id: userId });
  }

  public async findByUserIdWithoutTenant(userId: string): Promise<IUserDocument | null> {
    return UserModel.findById(userId);
  }

  public async updatePassword(tenantId: string, userId: string, passwordHash: string): Promise<IUserDocument | null> {
    return UserModel.findOneAndUpdate(
      { tenantId, _id: userId },
      { passwordHash },
      { new: true }
    );
  }

  public async updateStatus(tenantId: string, userId: string, status: UserStatus): Promise<IUserDocument | null> {
    return UserModel.findOneAndUpdate(
      { tenantId, _id: userId },
      { status },
      { new: true }
    );
  }

  public async incrementFailedAttempts(tenantId: string, userId: string): Promise<IUserDocument | null> {
    const user = await this.findById(tenantId, userId);
    if (!user) return null;

    const newAttempts = user.failedLoginAttempts + 1;
    let lockoutUntil: Date | undefined = undefined;

    if (newAttempts >= env.MAX_FAILED_LOGIN_ATTEMPTS) {
      lockoutUntil = new Date(Date.now() + env.ACCOUNT_LOCKOUT_DURATION_MINUTES * 60 * 1000);
    }

    return UserModel.findOneAndUpdate(
      { tenantId, _id: userId },
      {
        failedLoginAttempts: newAttempts,
        ...(lockoutUntil && { lockoutUntil, status: UserStatus.LOCKED }),
      },
      { new: true }
    );
  }

  public async resetFailedAttemptsAndRecordLogin(tenantId: string, userId: string): Promise<IUserDocument | null> {
    return UserModel.findOneAndUpdate(
      { tenantId, _id: userId },
      {
        failedLoginAttempts: 0,
        lockoutUntil: undefined,
        status: UserStatus.ACTIVE,
        lastLoginAt: new Date(),
      },
      { new: true }
    );
  }
}

export const userRepository = new UserRepository();
