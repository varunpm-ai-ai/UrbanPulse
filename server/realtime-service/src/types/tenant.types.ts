export interface TenantContext {
  tenantId: string;
  name?: string;
  maxConnectionsAllowed?: number;
  isActive: boolean;
}

export interface RoomIdentifier {
  tenantId: string;
  category: 'tenant' | 'user' | 'navigation' | 'traffic' | 'system' | 'custom';
  name: string;
}
