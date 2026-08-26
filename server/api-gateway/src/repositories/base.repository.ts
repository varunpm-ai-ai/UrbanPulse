import { IBaseRepository } from '../interfaces/repositories/base-repository.interface.js';

export abstract class BaseRepository<T extends { id: string; tenantId: string }>
  implements IBaseRepository<T>
{
  protected storage: Map<string, T> = new Map();

  async findById(id: string, tenantId: string): Promise<T | null> {
    const item = this.storage.get(id);
    if (item && item.tenantId === tenantId) {
      return item;
    }
    return null;
  }

  async find(filter: Partial<T>, tenantId: string): Promise<T[]> {
    const results: T[] = [];
    for (const item of this.storage.values()) {
      if (item.tenantId !== tenantId) continue;
      let matches = true;
      for (const [key, value] of Object.entries(filter)) {
        if ((item as Record<string, unknown>)[key] !== value) {
          matches = false;
          break;
        }
      }
      if (matches) results.push(item);
    }
    return results;
  }

  async create(item: Partial<T>, tenantId: string): Promise<T> {
    const created = {
      ...item,
      tenantId,
    } as T;
    this.storage.set(created.id, created);
    return created;
  }

  async update(id: string, item: Partial<T>, tenantId: string): Promise<T | null> {
    const existing = await this.findById(id, tenantId);
    if (!existing) return null;
    const updated = { ...existing, ...item };
    this.storage.set(id, updated);
    return updated;
  }

  async delete(id: string, tenantId: string): Promise<boolean> {
    const existing = await this.findById(id, tenantId);
    if (!existing) return false;
    return this.storage.delete(id);
  }
}
