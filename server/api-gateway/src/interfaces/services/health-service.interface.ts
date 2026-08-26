export interface IServiceStatus {
  status: 'UP' | 'DOWN' | 'DEGRADED';
  responseTimeMs?: number;
  message?: string;
}

export interface IHealthStatus {
  gateway: {
    status: 'UP';
    uptimeSeconds: number;
    timestamp: string;
  };
  database: IServiceStatus;
  downstreamServices: {
    authService: IServiceStatus;
    routingService: IServiceStatus;
    mapService: IServiceStatus;
    realtimeService: IServiceStatus;
  };
}

export interface IHealthService {
  getHealthStatus(): Promise<IHealthStatus>;
}
