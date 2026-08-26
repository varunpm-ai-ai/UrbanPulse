export type UserRole = 'ADMIN' | 'DISPATCHER' | 'RIDER' | 'VIEWER';

export interface UserProfile {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  role: UserRole;
  tenantId: string;
  tenantName?: string;
  avatarUrl?: string;
  phone?: string;
  preferences?: {
    preferredRouteType: 'fastest' | 'balanced' | 'bike_friendly' | 'scenic';
    avoidHighways: boolean;
    avoidHills: boolean;
    voiceNavigation: boolean;
    theme: 'light' | 'dark' | 'system';
    mapStyle: 'vector' | 'satellite' | 'dark' | 'light';
    speedUnit: 'kmh' | 'mph';
  };
  createdAt: string;
  updatedAt: string;
}

export interface UserSession {
  id: string;
  deviceName: string;
  browser: string;
  os: string;
  ipAddress: string;
  location: string;
  isCurrent: boolean;
  lastActive: string;
  createdAt: string;
}
