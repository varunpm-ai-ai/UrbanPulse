import { CentralEventBus } from './event-bus';
import { DispatchedEvent } from './event-types';
import { RoomManager } from '../rooms/room-manager';
import { logger } from '../utils/logger';
import { Server } from 'socket.io';

export class EventHandlers {
  private io: Server | null = null;

  public initialize(io: Server): void {
    this.io = io;
    const bus = CentralEventBus.getInstance();

    // Subscribe to all dispatched events on the central event bus
    bus.subscribe('*', this.handleDispatchedEvent.bind(this));
    logger.info('EventHandlers initialized and subscribed to Central Event Bus');
  }

  private handleDispatchedEvent(event: DispatchedEvent): void {
    if (!this.io) {
      logger.error('Socket.IO instance not initialized in EventHandlers');
      return;
    }

    try {
      const payloadWrapper = {
        channel: event.channel,
        type: event.type,
        payload: event.payload,
      };

      // Scenario 1: Target Specific User IDs
      if (event.targetUserIds && event.targetUserIds.length > 0) {
        for (const userId of event.targetUserIds) {
          const userRoom = RoomManager.getUserRoom(event.tenantId, userId);
          this.io.to(userRoom).emit('event', payloadWrapper);
          logger.debug('Broadcasted event to user room', { userRoom, eventType: event.type });
        }
        return;
      }

      // Scenario 2: Target Specific Navigation / Custom Room
      if (event.targetRoom) {
        if (RoomManager.isRoomAllowedForTenant(event.targetRoom, event.tenantId)) {
          this.io.to(event.targetRoom).emit('event', payloadWrapper);
          logger.debug('Broadcasted event to specific room', { room: event.targetRoom, eventType: event.type });
        }
        return;
      }

      // Scenario 3: Target Channel Room for Tenant
      const channelRoom = RoomManager.getTenantChannelRoom(event.tenantId, event.channel);
      this.io.to(channelRoom).emit('event', payloadWrapper);
      logger.debug('Broadcasted event to tenant channel room', { channelRoom, eventType: event.type });

    } catch (err: any) {
      logger.error('Error handling dispatched event', { error: err.message, eventType: event.type });
    }
  }
}

export const eventHandlers = new EventHandlers();
