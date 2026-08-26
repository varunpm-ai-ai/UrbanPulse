import { Response } from 'express';
import { AuthenticatedRequest } from '../middlewares/auth.middleware';
import { sessionRepository } from '../repositories/session.repository';
import { presenceRepository } from '../repositories/presence.repository';

export class ConnectionsController {
  public static getConnections(req: AuthenticatedRequest, res: Response): void {
    const tenantIdFilter = req.query.tenantId as string | undefined;

    if (tenantIdFilter) {
      const tenantSockets = sessionRepository.getSocketsForTenant(tenantIdFilter);
      const summary = presenceRepository.getTenantSummary(tenantIdFilter);
      res.status(200).json({
        tenantId: tenantIdFilter,
        summary,
        socketIds: tenantSockets,
      });
      return;
    }

    const totalSessions = sessionRepository.getTotalSessionCount();
    const uniqueUsers = presenceRepository.getUniqueUserCount();
    const activeTenants = presenceRepository.getActiveTenantIds();

    res.status(200).json({
      totalConnections: totalSessions,
      totalUniqueUsers: uniqueUsers,
      activeTenantsCount: activeTenants.length,
      activeTenantIds: activeTenants,
    });
  }
}
