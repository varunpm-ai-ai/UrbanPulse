import { sessionRepository } from '../repositories/session.repository';
import { presenceRepository } from '../repositories/presence.repository';
import { MetricsUtil, SystemResourceMetrics } from '../utils/metrics.util';
import { SystemPresenceStats } from '../types/presence.types';

export interface ServiceStatisticsResponse {
  timestamp: string;
  presence: SystemPresenceStats;
  resources: SystemResourceMetrics;
}

export class MetricsService {
  /**
   * Compiles live system statistics, connection breakdowns, and hardware performance metrics
   */
  public static getSystemStatistics(): ServiceStatisticsResponse {
    const totalSockets = sessionRepository.getTotalSessionCount();
    const totalUsers = presenceRepository.getUniqueUserCount();
    const activeTenantIds = presenceRepository.getActiveTenantIds();
    const tenantBreakdown = presenceRepository.getAllTenantSummaries();

    let totalActiveNavigations = 0;
    for (const summary of Object.values(tenantBreakdown)) {
      totalActiveNavigations += summary.totalActiveNavigations;
    }

    const resources = MetricsUtil.getResourceMetrics();

    return {
      timestamp: new Date().toISOString(),
      presence: {
        totalSockets,
        totalUsers,
        totalTenants: activeTenantIds.length,
        totalActiveNavigations,
        tenantBreakdown,
        uptimeSeconds: resources.uptimeSeconds,
      },
      resources,
    };
  }
}
