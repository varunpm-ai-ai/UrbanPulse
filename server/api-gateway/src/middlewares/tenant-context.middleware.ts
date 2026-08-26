import { Request, Response, NextFunction } from 'express';
import { HEADER_TENANT_ID } from '../constants/index.js';
import { ITenantContext } from '../types/index.js';

export interface ITenantResolver {
  resolve(req: Request): ITenantContext;
}

export class DefaultTenantResolver implements ITenantResolver {
  public resolve(req: Request): ITenantContext {
    const headerTenantId = req.headers[HEADER_TENANT_ID] as string;
    if (headerTenantId && headerTenantId.trim().length > 0) {
      return {
        tenantId: headerTenantId.trim(),
        source: 'HEADER',
      };
    }

    if (req.user && req.user.tenantId) {
      return {
        tenantId: req.user.tenantId,
        source: 'JWT',
      };
    }

    const queryTenantId = req.query.tenantId as string;
    if (queryTenantId && queryTenantId.trim().length > 0) {
      return {
        tenantId: queryTenantId.trim(),
        source: 'QUERY',
      };
    }

    return {
      tenantId: 'tenant-default',
      source: 'DEFAULT',
    };
  }
}

export const tenantContextMiddleware = (resolver: ITenantResolver = new DefaultTenantResolver()) => {
  return (req: Request, res: Response, next: NextFunction): void => {
    const tenantContext = resolver.resolve(req);
    
    req.tenantContext = tenantContext;
    req.tenantId = tenantContext.tenantId;

    res.setHeader(HEADER_TENANT_ID, tenantContext.tenantId);

    next();
  };
};
