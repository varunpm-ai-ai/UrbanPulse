import { apiClient } from '@/lib/api-client';
import { GeoLocation } from '@/types/map';

export const mapService = {
  async geocodeAddress(query: string): Promise<GeoLocation[]> {
    try {
      const response = await apiClient.get<GeoLocation[]>('/map/geocode', { params: { q: query } });
      return response.data;
    } catch {
      // Mock geocoding search results
      if (!query.trim()) return [];
      return [
        {
          lat: 40.7128,
          lng: -74.006,
          name: `${query} (Financial District, NYC)`,
          address: `${query}, New York, NY 10007`,
        },
        {
          lat: 40.758,
          lng: -73.998,
          name: `${query} (Midtown Transit Center)`,
          address: `${query}, 8th Ave, New York, NY 10018`,
        },
        {
          lat: 40.7829,
          lng: -73.9654,
          name: `${query} (Central Park East)`,
          address: `${query}, 5th Ave, New York, NY 10028`,
        },
      ];
    }
  },

  async reverseGeocode(lat: number, lng: number): Promise<GeoLocation> {
    try {
      const response = await apiClient.get<GeoLocation>('/map/reverse', { params: { lat, lng } });
      return response.data;
    } catch {
      return {
        lat,
        lng,
        name: 'Current Pin Location',
        address: `${lat.toFixed(4)}, ${lng.toFixed(4)}, New York, NY`,
      };
    }
  },
};
