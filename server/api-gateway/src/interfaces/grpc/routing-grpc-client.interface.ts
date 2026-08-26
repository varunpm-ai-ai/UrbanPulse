export interface IRoutingGrpcClient {
  calculateRoute(request: {
    tenantId: string;
    userId: string;
    origin: { latitude: number; longitude: number };
    destination: { latitude: number; longitude: number };
    preferencesJson: string;
  }): Promise<{ routeId: string; distanceKm: number; estimatedDurationMinutes: number; waypointsJson: string }>;
}
