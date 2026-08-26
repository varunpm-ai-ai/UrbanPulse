import { UserProfile } from './user';
import { TenantInfo } from './tenant';

export interface LoginCredentials {
  email: string;
  password: string;
  rememberMe?: boolean;
}

export interface RegisterUserPayload {
  email: string;
  password: string;
  firstName: string;
  lastName: string;
  tenantSlug: string;
  role?: string;
}

export interface RegisterTenantPayload {
  tenantName: string;
  tenantSlug: string;
  adminEmail: string;
  adminPassword: string;
  adminFirstName: string;
  adminLastName: string;
  primaryCity: string;
  plan: 'free' | 'pro' | 'enterprise';
}

export interface AuthTokens {
  accessToken: string;
  refreshToken: string;
  expiresIn: number;
}

export interface AuthResponse {
  tokens: AuthTokens;
  user: UserProfile;
  tenant: TenantInfo;
}

export interface RefreshTokenResponse {
  accessToken: string;
  expiresIn: number;
}
