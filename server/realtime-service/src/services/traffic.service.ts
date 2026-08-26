import { eventBus } from '../events/event-bus';
import { SystemEventType, SubscriptionChannel, TrafficUpdatePayload, IncidentUpdatePayload, RoadClosedPayload, MapUpdatedPayload } from '../types/events.types';
import { EventPayloadValidator } from '../validators/event-payloads.validator';
import { logger } from '../utils/logger';

export class TrafficService {
  /**
   * Receives traffic update from Map Service and broadcasts to tenant traffic channel
   */
  public static broadcastTrafficUpdate(payload: TrafficUpdatePayload): void {
    const validatedPayload = EventPayloadValidator.validate(SystemEventType.TRAFFIC_UPDATE, payload);

    eventBus.publish({
      channel: SubscriptionChannel.TRAFFIC,
      type: SystemEventType.TRAFFIC_UPDATE,
      tenantId: validatedPayload.tenantId,
      payload: validatedPayload,
    });

    logger.debug('Broadcasted traffic update', { segmentId: validatedPayload.segmentId, tenantId: validatedPayload.tenantId });
  }

  /**
   * Receives incident update and broadcasts to tenant traffic channel
   */
  public static broadcastIncidentUpdate(payload: IncidentUpdatePayload): void {
    const validatedPayload = EventPayloadValidator.validate(SystemEventType.INCIDENT_UPDATE, payload);

    eventBus.publish({
      channel: SubscriptionChannel.TRAFFIC,
      type: SystemEventType.INCIDENT_UPDATE,
      tenantId: validatedPayload.tenantId,
      payload: validatedPayload,
    });

    logger.info('Broadcasted incident update', { incidentId: validatedPayload.incidentId, tenantId: validatedPayload.tenantId });
  }

  /**
   * Receives road closure and broadcasts to tenant traffic channel
   */
  public static broadcastRoadClosed(payload: RoadClosedPayload): void {
    const validatedPayload = EventPayloadValidator.validate(SystemEventType.ROAD_CLOSED, payload);

    eventBus.publish({
      channel: SubscriptionChannel.TRAFFIC,
      type: SystemEventType.ROAD_CLOSED,
      tenantId: validatedPayload.tenantId,
      payload: validatedPayload,
    });

    logger.info('Broadcasted road closure', { roadId: validatedPayload.roadId, tenantId: validatedPayload.tenantId });
  }

  /**
   * Receives map update and broadcasts to tenant system/traffic channel
   */
  public static broadcastMapUpdated(payload: MapUpdatedPayload): void {
    const validatedPayload = EventPayloadValidator.validate(SystemEventType.MAP_UPDATED, payload);

    eventBus.publish({
      channel: SubscriptionChannel.TRAFFIC,
      type: SystemEventType.MAP_UPDATED,
      tenantId: validatedPayload.tenantId,
      payload: validatedPayload,
    });

    logger.info('Broadcasted map updated', { regionId: validatedPayload.regionId, version: validatedPayload.version });
  }
}
