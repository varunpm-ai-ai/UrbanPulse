export interface IMapGrpcClient {
  getTileData(request: { zoom: number; x: number; y: number; tenantId: string }): Promise<{ tileBuffer: Uint8Array }>;
  geocodeAddress(request: { address: string; tenantId: string }): Promise<{ latitude: number; longitude: number; formattedAddress: string }>;
}
