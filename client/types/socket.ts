import { TrafficIncident } from './traffic';

export interface LocationUpdatePayload {
  userId: string;
  lat: number;
  lng: number;
  speedKmh: number;
  heading: number;
  timestamp: string;
}

export interface RouteUpdatePayload {
  routeId: string;
  recalculated: boolean;
  newEtaMinutes: number;
  newDistanceKm: number;
  reason?: string;
}

export interface SystemNotificationPayload {
  id: string;
  title: string;
  message: string;
  type: 'info' | 'warning' | 'error' | 'success';
  timestamp: string;
  read: boolean;
}

export interface ServerToClientEvents {
  'traffic:update': (incident: TrafficIncident) => void;
  'traffic:resolved': (incidentId: string) => void;
  'route:update': (data: RouteUpdatePayload) => void;
  'location:rider-update': (data: LocationUpdatePayload) => void;
  'notification:new': (notification: SystemNotificationPayload) => void;
  'connect': () => void;
  'disconnect': () => void;
}

export interface ClientToServerEvents {
  'location:send': (location: { lat: number; lng: number; speed: number; heading: number }) => void;
  'route:subscribe': (routeId: string) => void;
  'route:unsubscribe': (routeId: string) => void;
  'traffic:subscribe-bounds': (bounds: { swLat: number; swLng: number; neLat: number; neLng: number }) => void;
}
