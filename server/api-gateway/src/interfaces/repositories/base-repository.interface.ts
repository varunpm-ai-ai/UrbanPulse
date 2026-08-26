export interface IBaseRepository<T> {
  findById(id: string, tenantId: string): Promise<T | null>;
  find(filter: Partial<T>, tenantId: string): Promise<T[]>;
  create(item: Partial<T>, tenantId: string): Promise<T>;
  update(id: string, item: Partial<T>, tenantId: string): Promise<T | null>;
  delete(id: string, tenantId: string): Promise<boolean>;
}
