export interface IRealtimeGrpcClient {
  publishRiderLocation(request: { tenantId: string; userId: string; latitude: number; longitude: number; speed: number }): Promise<{ acknowledged: boolean }>;
  broadcastAlert(request: { tenantId: string; alertType: string; message: string; boundsJson: string }): Promise<{ deliveredCount: number }>;
}
