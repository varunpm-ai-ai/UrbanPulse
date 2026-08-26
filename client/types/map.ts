export interface GeoLocation {
  lat: number;
  lng: number;
  address?: string;
  name?: string;
}

export interface BoundingBox {
  southWest: GeoLocation;
  northEast: GeoLocation;
}

export type MapTileStyle = 'light' | 'dark' | 'satellite' | 'outdoors';

export interface MarkerPoint {
  id: string;
  position: GeoLocation;
  title: string;
  type: 'start' | 'destination' | 'waypoint' | 'user' | 'incident';
  icon?: string;
  description?: string;
}
