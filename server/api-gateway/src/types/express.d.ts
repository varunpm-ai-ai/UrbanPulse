import { ITenantContext, IUserContext } from './context.type.js';

declare global {
  namespace Express {
    interface Request {
      requestId?: string;
      tenantId?: string;
      tenantContext?: ITenantContext;
      user?: IUserContext;
    }
  }
}
