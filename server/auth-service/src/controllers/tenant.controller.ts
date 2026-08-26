import { Request, Response, NextFunction } from 'express';
import { tenantService } from '../services/tenant.service.js';
import { ApiResponse } from '../utils/apiResponse.js';
import { HttpStatusCode } from '../constants/http.js';
import { UnauthorizedError } from '../errors/AppError.js';

export class TenantController {
  public getTenantDetails = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      if (!req.user) {
        throw new UnauthorizedError('Unauthorized');
      }

      const tenant = await tenantService.getTenantById(req.user.tenantId);

      ApiResponse.success(
        res,
        'Tenant details retrieved',
        {
          tenantId: tenant.tenantId,
          name: tenant.name,
          slug: tenant.slug,
          logo: tenant.logo,
          status: tenant.status,
          createdAt: tenant.createdAt,
        },
        HttpStatusCode.OK
      );
    } catch (error) {
      next(error);
    }
  };
}

export const tenantController = new TenantController();
