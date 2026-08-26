import { tenantRepository } from '../repositories/tenant.repository.js';
import { ITenantDocument, TenantStatus } from '../interfaces/tenant.interface.js';
import { NotFoundError } from '../errors/AppError.js';

export class TenantService {
  public async getTenantById(tenantId: string): Promise<ITenantDocument> {
    const tenant = await tenantRepository.findByTenantId(tenantId);
    if (!tenant) {
      throw new NotFoundError(`Tenant not found: ${tenantId}`);
    }
    return tenant;
  }

  public async getTenantBySlug(slug: string): Promise<ITenantDocument> {
    const tenant = await tenantRepository.findBySlug(slug);
    if (!tenant) {
      throw new NotFoundError(`Tenant with slug '${slug}' not found`);
    }
    return tenant;
  }

  public async updateTenantStatus(tenantId: string, status: TenantStatus): Promise<ITenantDocument> {
    const updated = await tenantRepository.updateStatus(tenantId, status);
    if (!updated) {
      throw new NotFoundError(`Tenant not found: ${tenantId}`);
    }
    return updated;
  }
}

export const tenantService = new TenantService();
