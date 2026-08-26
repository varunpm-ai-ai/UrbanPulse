import { apiClient } from '@/lib/api-client';
import { TrafficIncident, TrafficSummary } from '@/types/traffic';
import { MOCK_TRAFFIC_INCIDENTS, MOCK_TRAFFIC_SUMMARY } from '@/constants/mock-data';

export const trafficService = {
  async getIncidents(): Promise<TrafficIncident[]> {
    try {
      const response = await apiClient.get<TrafficIncident[]>('/traffic/incidents');
      return response.data;
    } catch {
      return MOCK_TRAFFIC_INCIDENTS;
    }
  },

  async getTrafficSummary(): Promise<TrafficSummary> {
    try {
      const response = await apiClient.get<TrafficSummary>('/traffic/summary');
      return response.data;
    } catch {
      return MOCK_TRAFFIC_SUMMARY;
    }
  },

  async reportIncident(incident: Partial<TrafficIncident>): Promise<TrafficIncident> {
    try {
      const response = await apiClient.post<TrafficIncident>('/traffic/report', incident);
      return response.data;
    } catch {
      return {
        id: `inc-${Date.now()}`,
        type: incident.type || 'hazard',
        title: incident.title || 'User Reported Incident',
        description: incident.description || 'Reported via mobile bike client',
        severity: incident.severity || 'moderate',
        location: incident.location || { lat: 40.7128, lng: -74.006 },
        affectedRoad: incident.affectedRoad || 'Local Bike Connector',
        delayMinutes: incident.delayMinutes || 4,
        reportedAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        estimatedResolution: 'Under Inspection',
        affectsBikes: true,
      };
    }
  },
};
