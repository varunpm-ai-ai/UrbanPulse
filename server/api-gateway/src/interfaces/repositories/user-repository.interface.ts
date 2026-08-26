import { IBaseRepository } from './base-repository.interface.js';
import { IUserProfile } from '../services/user-service.interface.js';

export interface IUserRepository extends IBaseRepository<IUserProfile> {
  findByEmail(email: string, tenantId: string): Promise<IUserProfile | null>;
}
