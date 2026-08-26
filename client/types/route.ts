import { GeoLocation } from './map';

export type RoutePreference = 'fastest' | 'balanced' | 'bike_friendly' | 'scenic';

export interface ElevationPoint {
  distanceKm: number;
  elevationMeters: number;
}

export interface TurnInstruction {
  id: string;
  stepNumber: number;
  instruction: string;
  distanceMeters: number;
  durationSeconds: number;
  type: 'straight' | 'turn_left' | 'turn_right' | 'slight_left' | 'slight_right' | 'u_turn' | 'arrive';
  streetName: string;
  location: GeoLocation;
}

export interface RouteOption {
  id: string;
  name: string;
  preferenceType: RoutePreference;
  distanceKm: number;
  durationMinutes: number;
  trafficDelayMinutes: number;
  safetyScore: number; // 0 - 100
  bikeLanePercentage: number; // 0 - 100
  elevationGainMeters: number;
  polyline: [number, number][]; // Array of [lat, lng]
  elevationProfile: ElevationPoint[];
  instructions: TurnInstruction[];
  isRecommended?: boolean;
}

export interface RoutePlanRequest {
  origin: GeoLocation;
  destination: GeoLocation;
  waypoints?: GeoLocation[];
  preference: RoutePreference;
  avoidHighways?: boolean;
  avoidUnpaved?: boolean;
  electricBike?: boolean;
}

export interface RoutePlanResponse {
  routes: RouteOption[];
  selectedRouteId: string;
  origin: GeoLocation;
  destination: GeoLocation;
  generatedAt: string;
}

export interface SavedRoute {
  id: string;
  title: string;
  originName: string;
  destinationName: string;
  origin: GeoLocation;
  destination: GeoLocation;
  distanceKm: number;
  durationMinutes: number;
  preference: RoutePreference;
  createdAt: string;
  isFavorite: boolean;
}
