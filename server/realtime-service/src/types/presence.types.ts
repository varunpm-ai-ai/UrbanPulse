export interface UserPresenceState {
  userId: string;
  tenantId: string;
  activeSockets: Set<string>;
  connectedAt: Date;
  lastSeenAt: Date;
  activeNavigationId?: string;
}

export interface TenantPresenceSummary {
  tenantId: string;
  totalConnectedUsers: number;
  totalActiveSockets: number;
  totalActiveNavigations: number;
}

export interface SystemPresenceStats {
  totalSockets: number;
  totalUsers: number;
  totalTenants: number;
  totalActiveNavigations: number;
  tenantBreakdown: Record<string, TenantPresenceSummary>;
  uptimeSeconds: number;
}
