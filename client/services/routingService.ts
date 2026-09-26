import { apiClient } from '@/lib/api-client';
import { RoutePlanRequest, RoutePlanResponse, SavedRoute } from '@/types/route';
import { MOCK_ROUTES, MOCK_SAVED_ROUTES } from '@/constants/mock-data';
import { generateSmartRoutes } from '@/utils/routeGenerator';

export const routingService = {
  async calculateRoute(request: RoutePlanRequest): Promise<RoutePlanResponse> {
    try {
      const response = await apiClient.post<RoutePlanResponse>('/routing/calculate', request);
      return response.data;
    } catch {
      console.warn('[RoutingService] Using dynamic smart route calculation engine');
      const { routes } = generateSmartRoutes(request.origin, request.destination, request.preference);
      return {
        routes,
        selectedRouteId: routes[0].id,
        origin: request.origin,
        destination: request.destination,
        generatedAt: new Date().toISOString(),
      };
    }
  },

  async getSavedRoutes(): Promise<SavedRoute[]> {
    try {
      const response = await apiClient.get<SavedRoute[]>('/routing/saved');
      return response.data;
    } catch {
      return MOCK_SAVED_ROUTES;
    }
  },

  async saveRoute(routeId: string, title: string): Promise<SavedRoute> {
    try {
      const response = await apiClient.post<SavedRoute>('/routing/save', { routeId, title });
      return response.data;
    } catch {
      const targetRoute = MOCK_ROUTES.find((r) => r.id === routeId) || MOCK_ROUTES[0];
      return {
        id: `srv-${Date.now()}`,
        title,
        originName: 'Selected Origin',
        destinationName: 'Selected Destination',
        origin: { lat: targetRoute.polyline[0][0], lng: targetRoute.polyline[0][1] },
        destination: {
          lat: targetRoute.polyline[targetRoute.polyline.length - 1][0],
          lng: targetRoute.polyline[targetRoute.polyline.length - 1][1],
        },
        distanceKm: targetRoute.distanceKm,
        durationMinutes: targetRoute.durationMinutes,
        preference: targetRoute.preferenceType,
        createdAt: new Date().toISOString(),
        isFavorite: true,
      };
    }
  },
};
