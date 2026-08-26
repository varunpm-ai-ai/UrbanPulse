import { eventBus } from '../events/event-bus';
import { SystemEventType, SubscriptionChannel, RouteRecalculatedPayload, EtaUpdatedPayload } from '../types/events.types';
import { EventPayloadValidator } from '../validators/event-payloads.validator';
import { RoomManager } from '../rooms/room-manager';
import { logger } from '../utils/logger';

export class RouteService {
  /**
   * Receives route recalculation from Routing Service and broadcasts to navigation room or user
   */
  public static broadcastRouteRecalculated(payload: RouteRecalculatedPayload): void {
    const validated = EventPayloadValidator.validate(SystemEventType.ROUTE_RECALCULATED, payload) as RouteRecalculatedPayload;
    const targetRoom = RoomManager.getNavigationRoom(validated.tenantId, validated.navigationId);

    eventBus.publish({
      channel: SubscriptionChannel.ROUTE,
      type: SystemEventType.ROUTE_RECALCULATED,
      tenantId: validated.tenantId,
      payload: validated,
      targetRoom,
    });

    logger.info('Broadcasted route recalculation', { navigationId: validated.navigationId, userId: validated.userId });
  }

  /**
   * Receives ETA update from Routing Service and broadcasts to navigation room
   */
  public static broadcastEtaUpdated(payload: EtaUpdatedPayload): void {
    const validated = EventPayloadValidator.validate(SystemEventType.ETA_UPDATED, payload) as EtaUpdatedPayload;
    const targetRoom = RoomManager.getNavigationRoom(validated.tenantId, validated.navigationId);

    eventBus.publish({
      channel: SubscriptionChannel.ROUTE,
      type: SystemEventType.ETA_UPDATED,
      tenantId: validated.tenantId,
      payload: validated,
      targetRoom,
    });

    logger.debug('Broadcasted ETA update', { navigationId: validated.navigationId, etaSeconds: validated.estimatedSecondsRemaining });
  }
}
