import { GeoLocation } from '@/types/map';

// Calculate Haversine distance in km between two geo points
export const calculateHaversineDistanceKm = (start: GeoLocation, end: GeoLocation): number => {
  const R = 6371; // Earth radius in km
  const dLat = ((end.lat - start.lat) * Math.PI) / 180;
  const dLng = ((end.lng - start.lng) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos((start.lat * Math.PI) / 180) *
      Math.cos((end.lat * Math.PI) / 180) *
      Math.sin(dLng / 2) *
      Math.sin(dLng / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return parseFloat((R * c).toFixed(2));
};

// Estimate cycling time in minutes assuming average 18 km/h speed
export const calculateCyclingDurationMinutes = (distanceKm: number, elevationGainMeters: number = 0): number => {
  const baseMinutes = (distanceKm / 18) * 60;
  const elevationDelay = (elevationGainMeters / 100) * 4; // 4 mins extra per 100m climb
  return Math.round(baseMinutes + elevationDelay);
};
