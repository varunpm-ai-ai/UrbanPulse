export enum SystemEventType {
  TRAFFIC_UPDATE = 'TRAFFIC_UPDATE',
  INCIDENT_UPDATE = 'INCIDENT_UPDATE',
  ROAD_CLOSED = 'ROAD_CLOSED',
  ROUTE_RECALCULATED = 'ROUTE_RECALCULATED',
  ETA_UPDATED = 'ETA_UPDATED',
  NAVIGATION_STARTED = 'NAVIGATION_STARTED',
  NAVIGATION_STOPPED = 'NAVIGATION_STOPPED',
  USER_CONNECTED = 'USER_CONNECTED',
  USER_DISCONNECTED = 'USER_DISCONNECTED',
  SYSTEM_NOTIFICATION = 'SYSTEM_NOTIFICATION',
  MAP_UPDATED = 'MAP_UPDATED',
}

export enum SubscriptionChannel {
  TRAFFIC = 'traffic',
  NAVIGATION = 'navigation',
  ROUTE = 'route',
  SYSTEM = 'system',
  TENANT = 'tenant',
  NOTIFICATIONS = 'notifications',
}

export interface BaseEventPayload {
  eventId: string;
  eventType: SystemEventType;
  tenantId: string;
  timestamp: string;
}

export interface TrafficUpdatePayload extends BaseEventPayload {
  eventType: SystemEventType.TRAFFIC_UPDATE;
  segmentId: string;
  congestionLevel: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
  speedKmH: number;
  geometry?: string;
}

export interface IncidentUpdatePayload extends BaseEventPayload {
  eventType: SystemEventType.INCIDENT_UPDATE;
  incidentId: string;
  type: 'ACCIDENT' | 'CONSTRUCTION' | 'WEATHER' | 'HAZARD';
  severity: 'MINOR' | 'MODERATE' | 'SEVERE';
  latitude: number;
  longitude: number;
  description: string;
}

export interface RoadClosedPayload extends BaseEventPayload {
  eventType: SystemEventType.ROAD_CLOSED;
  roadId: string;
  roadName: string;
  reason: string;
  closedFrom: string;
  closedUntil?: string;
}

export interface RouteRecalculatedPayload extends BaseEventPayload {
  eventType: SystemEventType.ROUTE_RECALCULATED;
  navigationId: string;
  userId: string;
  newDistanceMeters: number;
  newDurationSeconds: number;
  polyline: string;
  reason: string;
}

export interface EtaUpdatedPayload extends BaseEventPayload {
  eventType: SystemEventType.ETA_UPDATED;
  navigationId: string;
  userId: string;
  estimatedSecondsRemaining: number;
  estimatedArrivalTimestamp: string;
}

export interface NavigationStartedPayload extends BaseEventPayload {
  eventType: SystemEventType.NAVIGATION_STARTED;
  navigationId: string;
  userId: string;
  origin: { latitude: number; longitude: number };
  destination: { latitude: number; longitude: number };
}

export interface NavigationStoppedPayload extends BaseEventPayload {
  eventType: SystemEventType.NAVIGATION_STOPPED;
  navigationId: string;
  userId: string;
  reason: 'DESTINATION_REACHED' | 'USER_CANCELLED' | 'ERROR';
}

export interface UserPresencePayload extends BaseEventPayload {
  eventType: SystemEventType.USER_CONNECTED | SystemEventType.USER_DISCONNECTED;
  userId: string;
  socketId: string;
  deviceInfo?: string;
}

export interface SystemNotificationPayload extends BaseEventPayload {
  eventType: SystemEventType.SYSTEM_NOTIFICATION;
  notificationId: string;
  level: 'INFO' | 'WARNING' | 'ALERT' | 'EMERGENCY';
  message: string;
  targetUserIds?: string[];
}

export interface MapUpdatedPayload extends BaseEventPayload {
  eventType: SystemEventType.MAP_UPDATED;
  regionId: string;
  version: string;
  updateDetails: string;
}

export type AnyEventPayload =
  | TrafficUpdatePayload
  | IncidentUpdatePayload
  | RoadClosedPayload
  | RouteRecalculatedPayload
  | EtaUpdatedPayload
  | NavigationStartedPayload
  | NavigationStoppedPayload
  | UserPresencePayload
  | SystemNotificationPayload
  | MapUpdatedPayload;
