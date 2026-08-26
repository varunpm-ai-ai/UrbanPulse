import { GeoLocation } from './map';

export type TrafficSeverity = 'low' | 'moderate' | 'heavy' | 'severe';
export type IncidentType = 'congestion' | 'closure' | 'accident' | 'construction' | 'hazard' | 'event';

export interface TrafficIncident {
  id: string;
  type: IncidentType;
  title: string;
  description: string;
  severity: TrafficSeverity;
  location: GeoLocation;
  affectedRoad: string;
  delayMinutes: number;
  reportedAt: string;
  updatedAt: string;
  estimatedResolution: string;
  affectsBikes: boolean;
}

export interface TrafficSummary {
  city: string;
  overallStatus: 'normal' | 'congested' | 'disrupted';
  activeIncidentsCount: number;
  averageSpeedKmh: number;
  roadClosuresCount: number;
  topIncidents: TrafficIncident[];
  updatedAt: string;
}
