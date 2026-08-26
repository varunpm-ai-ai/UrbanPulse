import { ITenantContext } from '../../types/index.js';

export interface ILocationCoordinate {
  latitude: number;
  longitude: number;
  address?: string;
}

export interface ICalculateRoutePayload {
  origin: ILocationCoordinate;
  destination: ILocationCoordinate;
  preferences?: {
    avoidTraffic?: boolean;
    elevationPreference?: 'flat' | 'balanced' | 'steep';
    safetyPriority?: 'high' | 'medium' | 'low';
  };
}

export interface IRouteDetails {
  id: string;
  routeId: string;
  tenantId: string;
  origin: ILocationCoordinate;
  destination: ILocationCoordinate;
  distanceKm: number;
  estimatedDurationMinutes: number;
  waypoints: ILocationCoordinate[];
  createdAt: string;
}

export interface IRouteService {
  calculateRoute(payload: ICalculateRoutePayload, userId: string, tenantContext: ITenantContext): Promise<IRouteDetails>;
  getRouteHistory(userId: string, tenantContext: ITenantContext): Promise<IRouteDetails[]>;
  getSavedRoutes(userId: string, tenantContext: ITenantContext): Promise<IRouteDetails[]>;
  saveRoute(routeId: string, userId: string, tenantContext: ITenantContext): Promise<{ success: boolean; message: string }>;
}
