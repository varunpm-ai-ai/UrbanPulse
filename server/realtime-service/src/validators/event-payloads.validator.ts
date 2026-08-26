import { z } from 'zod';
import { SystemEventType } from '../types/events.types';
import { ValidationError } from '../errors/validation.error';

const baseEventSchema = z.object({
  eventId: z.string().min(1, 'eventId is required'),
  tenantId: z.string().min(1, 'tenantId is required'),
  timestamp: z.string().datetime({ message: 'timestamp must be a valid ISO datetime string' }).or(z.string()),
});

export const trafficUpdateSchema = baseEventSchema.extend({
  eventType: z.literal(SystemEventType.TRAFFIC_UPDATE),
  segmentId: z.string().min(1),
  congestionLevel: z.enum(['LOW', 'MEDIUM', 'HIGH', 'CRITICAL']),
  speedKmH: z.number().nonnegative(),
  geometry: z.string().optional(),
});

export const incidentUpdateSchema = baseEventSchema.extend({
  eventType: z.literal(SystemEventType.INCIDENT_UPDATE),
  incidentId: z.string().min(1),
  type: z.enum(['ACCIDENT', 'CONSTRUCTION', 'WEATHER', 'HAZARD']),
  severity: z.enum(['MINOR', 'MODERATE', 'SEVERE']),
  latitude: z.number().min(-90).max(90),
  longitude: z.number().min(-180).max(180),
  description: z.string(),
});

export const roadClosedSchema = baseEventSchema.extend({
  eventType: z.literal(SystemEventType.ROAD_CLOSED),
  roadId: z.string().min(1),
  roadName: z.string(),
  reason: z.string(),
  closedFrom: z.string(),
  closedUntil: z.string().optional(),
});

export const routeRecalculatedSchema = baseEventSchema.extend({
  eventType: z.literal(SystemEventType.ROUTE_RECALCULATED),
  navigationId: z.string().min(1),
  userId: z.string().min(1),
  newDistanceMeters: z.number().nonnegative(),
  newDurationSeconds: z.number().nonnegative(),
  polyline: z.string(),
  reason: z.string(),
});

export const etaUpdatedSchema = baseEventSchema.extend({
  eventType: z.literal(SystemEventType.ETA_UPDATED),
  navigationId: z.string().min(1),
  userId: z.string().min(1),
  estimatedSecondsRemaining: z.number().nonnegative(),
  estimatedArrivalTimestamp: z.string(),
});

export const navigationStartedSchema = baseEventSchema.extend({
  eventType: z.literal(SystemEventType.NAVIGATION_STARTED),
  navigationId: z.string().min(1),
  userId: z.string().min(1),
  origin: z.object({ latitude: z.number(), longitude: z.number() }),
  destination: z.object({ latitude: z.number(), longitude: z.number() }),
});

export const navigationStoppedSchema = baseEventSchema.extend({
  eventType: z.literal(SystemEventType.NAVIGATION_STOPPED),
  navigationId: z.string().min(1),
  userId: z.string().min(1),
  reason: z.enum(['DESTINATION_REACHED', 'USER_CANCELLED', 'ERROR']),
});

export const systemNotificationSchema = baseEventSchema.extend({
  eventType: z.literal(SystemEventType.SYSTEM_NOTIFICATION),
  notificationId: z.string().min(1),
  level: z.enum(['INFO', 'WARNING', 'ALERT', 'EMERGENCY']),
  message: z.string().min(1),
  targetUserIds: z.array(z.string()).optional(),
});

export const mapUpdatedSchema = baseEventSchema.extend({
  eventType: z.literal(SystemEventType.MAP_UPDATED),
  regionId: z.string().min(1),
  version: z.string(),
  updateDetails: z.string(),
});

export class EventPayloadValidator {
  public static validate(eventType: SystemEventType, payload: any): any {
    try {
      switch (eventType) {
        case SystemEventType.TRAFFIC_UPDATE:
          return trafficUpdateSchema.parse(payload);
        case SystemEventType.INCIDENT_UPDATE:
          return incidentUpdateSchema.parse(payload);
        case SystemEventType.ROAD_CLOSED:
          return roadClosedSchema.parse(payload);
        case SystemEventType.ROUTE_RECALCULATED:
          return routeRecalculatedSchema.parse(payload);
        case SystemEventType.ETA_UPDATED:
          return etaUpdatedSchema.parse(payload);
        case SystemEventType.NAVIGATION_STARTED:
          return navigationStartedSchema.parse(payload);
        case SystemEventType.NAVIGATION_STOPPED:
          return navigationStoppedSchema.parse(payload);
        case SystemEventType.SYSTEM_NOTIFICATION:
          return systemNotificationSchema.parse(payload);
        case SystemEventType.MAP_UPDATED:
          return mapUpdatedSchema.parse(payload);
        default:
          return baseEventSchema.parse(payload);
      }
    } catch (err: any) {
      if (err instanceof z.ZodError) {
        throw new ValidationError(`Invalid payload for event type ${eventType}`, err.errors);
      }
      throw new ValidationError(`Validation failed: ${err.message}`);
    }
  }
}
