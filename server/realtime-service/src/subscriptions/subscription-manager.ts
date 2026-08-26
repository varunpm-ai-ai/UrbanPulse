import { CustomSocket } from '../types/socket.types';
import { SubscriptionChannel } from '../types/events.types';
import { RoomManager } from '../rooms/room-manager';
import { SubscriptionValidator } from '../validators/subscription.validator';
import { logger } from '../utils/logger';

export class SubscriptionManager {
  /**
   * Subscribes a socket connection to specified channels within its assigned tenant boundary
   */
  public static async subscribe(socket: CustomSocket, rawChannels: any): Promise<SubscriptionChannel[]> {
    const validatedChannels = SubscriptionValidator.validateChannels(rawChannels);
    const tenantId = socket.data.user.tenantId;
    const userId = socket.data.user.userId;

    const addedChannels: SubscriptionChannel[] = [];

    for (const channel of validatedChannels) {
      const roomName = RoomManager.getTenantChannelRoom(tenantId, channel);
      await socket.join(roomName);
      socket.data.subscribedChannels.add(channel);
      addedChannels.push(channel);
    }

    logger.info('Socket subscribed to channels', {
      socketId: socket.id,
      userId,
      tenantId,
      channels: addedChannels,
    });

    return addedChannels;
  }

  /**
   * Unsubscribes a socket connection from specified channels
   */
  public static async unsubscribe(socket: CustomSocket, rawChannels: any): Promise<SubscriptionChannel[]> {
    const validatedChannels = SubscriptionValidator.validateChannels(rawChannels);
    const tenantId = socket.data.user.tenantId;

    const removedChannels: SubscriptionChannel[] = [];

    for (const channel of validatedChannels) {
      if (socket.data.subscribedChannels.has(channel)) {
        const roomName = RoomManager.getTenantChannelRoom(tenantId, channel);
        await socket.leave(roomName);
        socket.data.subscribedChannels.delete(channel);
        removedChannels.push(channel);
      }
    }

    logger.info('Socket unsubscribed from channels', {
      socketId: socket.id,
      tenantId,
      channels: removedChannels,
    });

    return removedChannels;
  }

  /**
   * Restores subscriptions after connection recovery
   */
  public static async restoreSubscriptions(socket: CustomSocket, channels: SubscriptionChannel[]): Promise<void> {
    const tenantId = socket.data.user.tenantId;
    for (const channel of channels) {
      const roomName = RoomManager.getTenantChannelRoom(tenantId, channel);
      await socket.join(roomName);
      socket.data.subscribedChannels.add(channel);
    }
    logger.info('Restored socket subscriptions after recovery', {
      socketId: socket.id,
      tenantId,
      channels,
    });
  }
}
