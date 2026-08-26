import { TenantModel } from '../models/tenant.model.js';
import { ITenant, ITenantDocument, TenantStatus } from '../interfaces/tenant.interface.js';

export class TenantRepository {
  public async create(data: Partial<ITenant>): Promise<ITenantDocument> {
    return TenantModel.create(data);
  }

  public async findByTenantId(tenantId: string): Promise<ITenantDocument | null> {
    return TenantModel.findOne({ tenantId });
  }

  public async findBySlug(slug: string): Promise<ITenantDocument | null> {
    return TenantModel.findOne({ slug: slug.toLowerCase() });
  }

  public async updateStatus(tenantId: string, status: TenantStatus): Promise<ITenantDocument | null> {
    return TenantModel.findOneAndUpdate({ tenantId }, { status }, { new: true });
  }

  public async findAll(): Promise<ITenantDocument[]> {
    return TenantModel.find().sort({ createdAt: -1 });
  }
}

export const tenantRepository = new TenantRepository();
