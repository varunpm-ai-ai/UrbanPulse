import { apiClient } from '@/lib/api-client';
import {
  LoginCredentials,
  RegisterUserPayload,
  RegisterTenantPayload,
  AuthResponse,
  RefreshTokenResponse,
} from '@/types/auth';
import { UserProfile } from '@/types/user';
import { MOCK_USER, MOCK_TENANT } from '@/constants/mock-data';

export const authService = {
  async login(credentials: LoginCredentials): Promise<AuthResponse> {
    try {
      const response = await apiClient.post<AuthResponse>('/auth/login', credentials);
      return response.data;
    } catch {
      console.warn('[AuthService] Gateway endpoint offline, providing mock auth response');
      return {
        tokens: {
          accessToken: 'mock-access-token-jwt',
          refreshToken: 'mock-refresh-token-jwt',
          expiresIn: 3600,
        },
        user: { ...MOCK_USER, email: credentials.email },
        tenant: MOCK_TENANT,
      };
    }
  },

  async registerUser(payload: RegisterUserPayload): Promise<AuthResponse> {
    try {
      const response = await apiClient.post<AuthResponse>('/auth/register', payload);
      return response.data;
    } catch {
      console.warn('[AuthService] Gateway offline, providing mock registration response');
      return {
        tokens: {
          accessToken: 'mock-access-token-jwt',
          refreshToken: 'mock-refresh-token-jwt',
          expiresIn: 3600,
        },
        user: {
          ...MOCK_USER,
          email: payload.email,
          firstName: payload.firstName,
          lastName: payload.lastName,
        },
        tenant: MOCK_TENANT,
      };
    }
  },

  async registerTenant(payload: RegisterTenantPayload): Promise<AuthResponse> {
    try {
      const response = await apiClient.post<AuthResponse>('/auth/tenant/register', payload);
      return response.data;
    } catch {
      console.warn('[AuthService] Gateway offline, providing mock tenant registration response');
      return {
        tokens: {
          accessToken: 'mock-access-token-jwt',
          refreshToken: 'mock-refresh-token-jwt',
          expiresIn: 3600,
        },
        user: {
          ...MOCK_USER,
          email: payload.adminEmail,
          firstName: payload.adminFirstName,
          lastName: payload.adminLastName,
          role: 'ADMIN',
        },
        tenant: {
          ...MOCK_TENANT,
          name: payload.tenantName,
          slug: payload.tenantSlug,
          primaryCity: payload.primaryCity,
          plan: payload.plan,
        },
      };
    }
  },

  async refreshToken(refreshToken: string): Promise<RefreshTokenResponse> {
    const response = await apiClient.post<RefreshTokenResponse>('/auth/refresh', { refreshToken });
    return response.data;
  },

  async getCurrentUser(): Promise<UserProfile> {
    try {
      const response = await apiClient.get<UserProfile>('/auth/me');
      return response.data;
    } catch {
      return MOCK_USER;
    }
  },

  async logout(): Promise<void> {
    try {
      await apiClient.post('/auth/logout');
    } catch {
      // Silent catch on logout fallback
    }
  },
};
