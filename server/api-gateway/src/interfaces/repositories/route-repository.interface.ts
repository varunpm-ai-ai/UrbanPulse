import { IBaseRepository } from './base-repository.interface.js';
import { IRouteDetails } from '../services/route-service.interface.js';

export interface IRouteRepository extends IBaseRepository<IRouteDetails> {
  findByUserId(userId: string, tenantId: string): Promise<IRouteDetails[]>;
  findSavedByUserId(userId: string, tenantId: string): Promise<IRouteDetails[]>;
}
