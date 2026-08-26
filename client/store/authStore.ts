import { create } from 'zustand';
import { UserProfile } from '@/types/user';
import { TenantInfo } from '@/types/tenant';
import { MOCK_USER, MOCK_TENANT } from '@/constants/mock-data';
import { getStoredAccessToken, setStoredTokens, clearStoredTokens } from '@/lib/api-client';

interface AuthState {
  user: UserProfile | null;
  tenant: TenantInfo | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  
  // Actions
  setAuth: (user: UserProfile, tenant: TenantInfo, accessToken: string, refreshToken: string) => void;
  setUser: (user: UserProfile) => void;
  setTenant: (tenant: TenantInfo) => void;
  logout: () => void;
  initializeAuth: () => void;
  useDemoAuth: () => void;
}

export const useAuthStore = create<AuthState>((set) => ({
  user: null,
  tenant: null,
  isAuthenticated: false,
  isLoading: true,

  setAuth: (user, tenant, accessToken, refreshToken) => {
    setStoredTokens(accessToken, refreshToken);
    if (typeof window !== 'undefined') {
      localStorage.setItem('urbanpulse_tenant_id', tenant.id);
    }
    set({
      user,
      tenant,
      isAuthenticated: true,
      isLoading: false,
    });
  },

  setUser: (user) => set({ user }),
  setTenant: (tenant) => set({ tenant }),

  logout: () => {
    clearStoredTokens();
    if (typeof window !== 'undefined') {
      localStorage.removeItem('urbanpulse_tenant_id');
    }
    set({
      user: null,
      tenant: null,
      isAuthenticated: false,
      isLoading: false,
    });
  },

  initializeAuth: () => {
    const token = getStoredAccessToken();
    if (token) {
      // In production, validate token via Auth Service. For fallback/demo, initialize mock user
      set({
        user: MOCK_USER,
        tenant: MOCK_TENANT,
        isAuthenticated: true,
        isLoading: false,
      });
    } else {
      set({
        user: null,
        tenant: null,
        isAuthenticated: false,
        isLoading: false,
      });
    }
  },

  useDemoAuth: () => {
    setStoredTokens('demo-access-token', 'demo-refresh-token');
    if (typeof window !== 'undefined') {
      localStorage.setItem('urbanpulse_tenant_id', MOCK_TENANT.id);
    }
    set({
      user: MOCK_USER,
      tenant: MOCK_TENANT,
      isAuthenticated: true,
      isLoading: false,
    });
  },
}));
