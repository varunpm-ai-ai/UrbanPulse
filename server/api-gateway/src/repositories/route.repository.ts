import { BaseRepository } from './base.repository.js';
import { IRouteRepository } from '../interfaces/repositories/route-repository.interface.js';
import { IRouteDetails } from '../interfaces/services/route-service.interface.js';

export class RouteRepository
  extends BaseRepository<IRouteDetails>
  implements IRouteRepository
{
  private savedRoutesMap: Map<string, Set<string>> = new Map();

  async findByUserId(_userId: string, tenantId: string): Promise<IRouteDetails[]> {
    return this.find({}, tenantId);
  }

  async findSavedByUserId(userId: string, tenantId: string): Promise<IRouteDetails[]> {
    const savedIds = this.savedRoutesMap.get(`${tenantId}:${userId}`) || new Set();
    const results: IRouteDetails[] = [];
    for (const routeId of savedIds) {
      const route = await this.findById(routeId, tenantId);
      if (route) results.push(route);
    }
    return results;
  }

  async markRouteAsSaved(routeId: string, userId: string, tenantId: string): Promise<void> {
    const key = `${tenantId}:${userId}`;
    if (!this.savedRoutesMap.has(key)) {
      this.savedRoutesMap.set(key, new Set());
    }
    this.savedRoutesMap.get(key)!.add(routeId);
  }
}
