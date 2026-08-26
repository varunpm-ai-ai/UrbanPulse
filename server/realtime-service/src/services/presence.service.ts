import { CustomSocket } from '../types/socket.types';
import { presenceRepository } from '../repositories/presence.repository';
import { sessionRepository } from '../repositories/session.repository';
import { eventBus } from '../events/event-bus';
import { SubscriptionChannel, SystemEventType, UserPresencePayload } from '../types/events.types';
import { RoomManager } from '../rooms/room-manager';
import { logger } from '../utils/logger';

export class PresenceService {
  /**
   * Handles new socket connection registration in session & presence repositories
   */
  public static async handleConnection(socket: CustomSocket): Promise<void> {
    const { userId, tenantId } = socket.data.user;

    sessionRepository.saveSession(socket);
    const presenceState = presenceRepository.registerUserSocket(userId, tenantId, socket.id);

    // Auto-join user-specific room & root tenant room
    const userRoom = RoomManager.getUserRoom(tenantId, userId);
    const tenantRootRoom = RoomManager.getTenantRootRoom(tenantId);
    await socket.join([userRoom, tenantRootRoom]);

    const payload: UserPresencePayload = {
      eventId: `evt_conn_${socket.id}_${Date.now()}`,
      eventType: SystemEventType.USER_CONNECTED,
      tenantId,
      userId,
      socketId: socket.id,
      timestamp: new Date().toISOString(),
      deviceInfo: socket.handshake.headers['user-agent'],
    };

    // Broadcast presence connection event on tenant system channel
    eventBus.publish({
      channel: SubscriptionChannel.SYSTEM,
      type: SystemEventType.USER_CONNECTED,
      tenantId,
      payload,
    });

    logger.info('User connected and joined isolation rooms', {
      userId,
      tenantId,
      socketId: socket.id,
      totalUserSockets: presenceState.activeSockets.size,
    });
  }

  /**
   * Handles socket disconnection cleanup
   */
  public static async handleDisconnection(socket: CustomSocket, reason: string): Promise<void> {
    const { userId, tenantId } = socket.data.user;

    sessionRepository.removeSession(socket.id);
    const { remainingSockets, isFullyDisconnected } = presenceRepository.unregisterUserSocket(userId, tenantId, socket.id);

    if (isFullyDisconnected) {
      const payload: UserPresencePayload = {
        eventId: `evt_disc_${socket.id}_${Date.now()}`,
        eventType: SystemEventType.USER_DISCONNECTED,
        tenantId,
        userId,
        socketId: socket.id,
        timestamp: new Date().toISOString(),
      };

      eventBus.publish({
        channel: SubscriptionChannel.SYSTEM,
        type: SystemEventType.USER_DISCONNECTED,
        tenantId,
        payload,
      });
    }

    logger.info('User socket disconnected', {
      userId,
      tenantId,
      socketId: socket.id,
      reason,
      remainingSockets,
      isFullyDisconnected,
    });
  }
}
