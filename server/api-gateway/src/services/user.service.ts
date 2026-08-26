import { IUserService, IUserProfile } from '../interfaces/services/user-service.interface.js';
import { IUserRepository } from '../interfaces/repositories/user-repository.interface.js';
import { ITenantContext } from '../types/index.js';
import { NotFoundError } from '../errors/index.js';
import { logger } from '../config/logger.js';

export class UserService implements IUserService {
  constructor(private readonly userRepository: IUserRepository) {}

  async getUserProfile(userId: string, tenantContext: ITenantContext): Promise<IUserProfile> {
    logger.info(`[UserService] Fetching profile for ${userId} [Tenant: ${tenantContext.tenantId}]`);

    const existingUser = await this.userRepository.findById(userId, tenantContext.tenantId);
    if (existingUser) {
      return existingUser;
    }

    const mockProfile: IUserProfile = {
      id: userId,
      email: 'cyclist@urbanpulse.io',
      fullName: 'Urban Cyclist',
      tenantId: tenantContext.tenantId,
      preferences: {
        cyclingSpeed: 'moderate',
        avoidHills: true,
        useBikeLanes: true,
      },
      createdAt: new Date().toISOString(),
    };

    return mockProfile;
  }

  async updateUserProfile(
    userId: string,
    data: Partial<IUserProfile>,
    tenantContext: ITenantContext,
  ): Promise<IUserProfile> {
    logger.info(`[UserService] Updating profile for ${userId} [Tenant: ${tenantContext.tenantId}]`);

    const updated = await this.userRepository.update(userId, data, tenantContext.tenantId);
    if (updated) {
      return updated;
    }

    const current = await this.getUserProfile(userId, tenantContext);
    const merged: IUserProfile = {
      ...current,
      ...data,
      preferences: {
        ...current.preferences,
        ...data.preferences,
      },
    };

    if (!merged) {
      throw new NotFoundError('User profile not found');
    }

    return merged;
  }
}
