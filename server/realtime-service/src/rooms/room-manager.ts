import { SubscriptionChannel } from '../types/events.types';
import { RoomIdentifier } from '../types/tenant.types';
import { logger } from '../utils/logger';

export class RoomManager {
  private static readonly PREFIX = 'tenant';

  /**
   * Generates isolated room name for tenant-wide channel broadcasts
   */
  public static getTenantChannelRoom(tenantId: string, channel: SubscriptionChannel): string {
    return `${RoomManager.PREFIX}:${tenantId}:${channel}`;
  }

  /**
   * Generates isolated room name for specific user within a tenant
   */
  public static getUserRoom(tenantId: string, userId: string): string {
    return `${RoomManager.PREFIX}:${tenantId}:user:${userId}`;
  }

  /**
   * Generates isolated room name for active navigation session within a tenant
   */
  public static getNavigationRoom(tenantId: string, navigationId: string): string {
    return `${RoomManager.PREFIX}:${tenantId}:nav:${navigationId}`;
  }

  /**
   * Generates global tenant root room
   */
  public static getTenantRootRoom(tenantId: string): string {
    return `${RoomManager.PREFIX}:${tenantId}:root`;
  }

  /**
   * Parses room name back to RoomIdentifier structure for security audits
   */
  public static parseRoomName(roomName: string): RoomIdentifier | null {
    const parts = roomName.split(':');
    if (parts.length < 3 || parts[0] !== RoomManager.PREFIX) {
      return null;
    }

    const tenantId = parts[1];
    const categoryRaw = parts[2];

    if (categoryRaw === 'user' && parts[3]) {
      return { tenantId, category: 'user', name: parts[3] };
    }
    if (categoryRaw === 'nav' && parts[3]) {
      return { tenantId, category: 'navigation', name: parts[3] };
    }
    if (Object.values(SubscriptionChannel).includes(categoryRaw as SubscriptionChannel)) {
      return { tenantId, category: categoryRaw as any, name: categoryRaw };
    }

    return { tenantId, category: 'custom', name: parts.slice(2).join(':') };
  }

  /**
   * Validates that a socket belonging to targetTenantId is not attempting to join a room of another tenant
   */
  public static isRoomAllowedForTenant(roomName: string, targetTenantId: string): boolean {
    const parsed = RoomManager.parseRoomName(roomName);
    if (!parsed) return false;
    const isAllowed = parsed.tenantId === targetTenantId;
    if (!isAllowed) {
      logger.warn('Tenant boundary violation blocked', { roomName, targetTenantId, attemptTenant: parsed.tenantId });
    }
    return isAllowed;
  }
}
