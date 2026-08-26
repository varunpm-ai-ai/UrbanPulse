import { UserPresenceState, TenantPresenceSummary } from '../types/presence.types';
import { logger } from '../utils/logger';

export class PresenceRepository {
  private static instance: PresenceRepository;
  private userPresence: Map<string, UserPresenceState> = new Map(); // userId -> UserPresenceState
  private tenantPresence: Map<string, Map<string, Set<string>>> = new Map(); // tenantId -> (userId -> Set<socketId>)

  private constructor() {}

  public static getInstance(): PresenceRepository {
    if (!PresenceRepository.instance) {
      PresenceRepository.instance = new PresenceRepository();
    }
    return PresenceRepository.instance;
  }

  public registerUserSocket(userId: string, tenantId: string, socketId: string): UserPresenceState {
    let presence = this.userPresence.get(userId);

    if (!presence) {
      presence = {
        userId,
        tenantId,
        activeSockets: new Set<string>(),
        connectedAt: new Date(),
        lastSeenAt: new Date(),
      };
      this.userPresence.set(userId, presence);
    }

    presence.activeSockets.add(socketId);
    presence.lastSeenAt = new Date();

    // Tenant presence indexing
    if (!this.tenantPresence.has(tenantId)) {
      this.tenantPresence.set(tenantId, new Map());
    }
    const tenantUsers = this.tenantPresence.get(tenantId)!;
    if (!tenantUsers.has(userId)) {
      tenantUsers.set(userId, new Set());
    }
    tenantUsers.get(userId)!.add(socketId);

    logger.debug('Registered user socket presence', { userId, tenantId, socketId, activeSocketCount: presence.activeSockets.size });
    return presence;
  }

  public unregisterUserSocket(userId: string, tenantId: string, socketId: string): { remainingSockets: number; isFullyDisconnected: boolean } {
    const presence = this.userPresence.get(userId);

    if (!presence) {
      return { remainingSockets: 0, isFullyDisconnected: true };
    }

    presence.activeSockets.delete(socketId);
    presence.lastSeenAt = new Date();

    const tenantUsers = this.tenantPresence.get(tenantId);
    if (tenantUsers && tenantUsers.has(userId)) {
      const userSockets = tenantUsers.get(userId)!;
      userSockets.delete(socketId);
      if (userSockets.size === 0) {
        tenantUsers.delete(userId);
      }
    }

    let isFullyDisconnected = false;
    if (presence.activeSockets.size === 0) {
      this.userPresence.delete(userId);
      isFullyDisconnected = true;
    }

    logger.debug('Unregistered user socket presence', { userId, socketId, remainingSockets: presence.activeSockets.size });
    return { remainingSockets: presence.activeSockets.size, isFullyDisconnected };
  }

  public getUserPresence(userId: string): UserPresenceState | undefined {
    return this.userPresence.get(userId);
  }

  public setNavigationSession(userId: string, navigationId?: string): void {
    const presence = this.userPresence.get(userId);
    if (presence) {
      presence.activeNavigationId = navigationId;
    }
  }

  public getTenantSummary(tenantId: string): TenantPresenceSummary {
    const tenantUsersMap = this.tenantPresence.get(tenantId);
    if (!tenantUsersMap) {
      return {
        tenantId,
        totalConnectedUsers: 0,
        totalActiveSockets: 0,
        totalActiveNavigations: 0,
      };
    }

    let totalActiveSockets = 0;
    let totalActiveNavigations = 0;

    for (const [userId, socketSet] of tenantUsersMap.entries()) {
      totalActiveSockets += socketSet.size;
      const userPresence = this.userPresence.get(userId);
      if (userPresence?.activeNavigationId) {
        totalActiveNavigations++;
      }
    }

    return {
      tenantId,
      totalConnectedUsers: tenantUsersMap.size,
      totalActiveSockets,
      totalActiveNavigations,
    };
  }

  public getUniqueUserCount(): number {
    return this.userPresence.size;
  }

  public getActiveTenantIds(): string[] {
    return Array.from(this.tenantPresence.keys());
  }

  public getAllTenantSummaries(): Record<string, TenantPresenceSummary> {
    const summaries: Record<string, TenantPresenceSummary> = {};
    for (const tenantId of this.tenantPresence.keys()) {
      summaries[tenantId] = this.getTenantSummary(tenantId);
    }
    return summaries;
  }
}

export const presenceRepository = PresenceRepository.getInstance();
