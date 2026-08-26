import { CustomSocket } from '../types/socket.types';
import { RoomManager } from '../rooms/room-manager';
import { presenceRepository } from '../repositories/presence.repository';
import { sessionRepository } from '../repositories/session.repository';
import { eventBus } from '../events/event-bus';
import { NavigationStartedPayload, NavigationStoppedPayload, SubscriptionChannel, SystemEventType } from '../types/events.types';
import { logger } from '../utils/logger';

export class NavigationService {
  /**
   * Starts an active navigation session for a user socket
   */
  public static async startNavigation(
    socket: CustomSocket,
    payload: { navigationId: string; origin: { latitude: number; longitude: number }; destination: { latitude: number; longitude: number } }
  ): Promise<void> {
    const { userId, tenantId } = socket.data.user;
    const { navigationId, origin, destination } = payload;

    // Join navigation room
    const navRoom = RoomManager.getNavigationRoom(tenantId, navigationId);
    await socket.join(navRoom);

    // Update socket data and repositories
    socket.data.activeNavigationId = navigationId;
    sessionRepository.updateNavigationId(socket.id, navigationId);
    presenceRepository.setNavigationSession(userId, navigationId);

    const eventPayload: NavigationStartedPayload = {
      eventId: `evt_nav_start_${navigationId}_${Date.now()}`,
      eventType: SystemEventType.NAVIGATION_STARTED,
      tenantId,
      navigationId,
      userId,
      origin,
      destination,
      timestamp: new Date().toISOString(),
    };

    eventBus.publish({
      channel: SubscriptionChannel.NAVIGATION,
      type: SystemEventType.NAVIGATION_STARTED,
      tenantId,
      payload: eventPayload,
      targetRoom: navRoom,
    });

    logger.info('Navigation session started', { userId, tenantId, navigationId });
  }

  /**
   * Stops an active navigation session
   */
  public static async stopNavigation(
    socket: CustomSocket,
    payload: { navigationId: string; reason?: 'DESTINATION_REACHED' | 'USER_CANCELLED' | 'ERROR' }
  ): Promise<void> {
    const { userId, tenantId } = socket.data.user;
    const { navigationId, reason = 'USER_CANCELLED' } = payload;

    const navRoom = RoomManager.getNavigationRoom(tenantId, navigationId);
    await socket.leave(navRoom);

    socket.data.activeNavigationId = undefined;
    sessionRepository.updateNavigationId(socket.id, undefined);
    presenceRepository.setNavigationSession(userId, undefined);

    const eventPayload: NavigationStoppedPayload = {
      eventId: `evt_nav_stop_${navigationId}_${Date.now()}`,
      eventType: SystemEventType.NAVIGATION_STOPPED,
      tenantId,
      navigationId,
      userId,
      reason,
      timestamp: new Date().toISOString(),
    };

    eventBus.publish({
      channel: SubscriptionChannel.NAVIGATION,
      type: SystemEventType.NAVIGATION_STOPPED,
      tenantId,
      payload: eventPayload,
      targetRoom: navRoom,
    });

    logger.info('Navigation session stopped', { userId, tenantId, navigationId, reason });
  }

  /**
   * Pauses active navigation session
   */
  public static async pauseNavigation(socket: CustomSocket, navigationId: string): Promise<void> {
    const { userId, tenantId } = socket.data.user;
    logger.info('Navigation session paused', { userId, tenantId, navigationId });
  }

  /**
   * Resumes active navigation session
   */
  public static async resumeNavigation(socket: CustomSocket, navigationId: string): Promise<void> {
    const { userId, tenantId } = socket.data.user;
    logger.info('Navigation session resumed', { userId, tenantId, navigationId });
  }
}
