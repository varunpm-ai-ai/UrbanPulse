import { BaseRepository } from './base.repository.js';
import { IUserRepository } from '../interfaces/repositories/user-repository.interface.js';
import { IUserProfile } from '../interfaces/services/user-service.interface.js';

export class UserRepository
  extends BaseRepository<IUserProfile>
  implements IUserRepository
{
  async findByEmail(email: string, tenantId: string): Promise<IUserProfile | null> {
    const users = await this.find({ email }, tenantId);
    return users[0] || null;
  }
}
