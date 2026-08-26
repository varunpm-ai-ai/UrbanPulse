import { Request, Response, NextFunction } from 'express';
import { tenantRepository } from '../repositories/tenant.repository.js';
import { BadRequestError, ForbiddenError } from '../errors/AppError.js';
import { TenantStatus } from '../interfaces/tenant.interface.js';
import { ErrorCode } from '../constants/http.js';

export const requireTenantContext = async (req: Request, _res: Response, next: NextFunction): Promise<void> => {
  try {
    const tenantId =
      (req.headers['x-tenant-id'] as string) ||
      (req.query.tenantId as string) ||
      req.body?.tenantId ||
      req.user?.tenantId;

    if (!tenantId) {
      throw new BadRequestError('Tenant context header (X-Tenant-Id) is required');
    }

    const tenant = await tenantRepository.findByTenantId(tenantId);
    if (!tenant) {
      throw new BadRequestError(`Tenant with ID '${tenantId}' does not exist`);
    }

    if (tenant.status !== TenantStatus.ACTIVE) {
      throw new ForbiddenError(`Tenant '${tenant.name}' is currently inactive or suspended`, ErrorCode.TENANT_INACTIVE);
    }

    next();
  } catch (error) {
    next(error);
  }
};
