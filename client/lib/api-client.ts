import axios, { AxiosError, InternalAxiosRequestConfig } from 'axios';
import { APP_CONFIG } from '@/constants/config';
import { toast } from 'sonner';

export const apiClient = axios.create({
  baseURL: APP_CONFIG.apiGatewayUrl,
  timeout: 15000,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Helper functions for token management
export const getStoredAccessToken = (): string | null => {
  if (typeof window === 'undefined') return null;
  return localStorage.getItem('urbanpulse_access_token');
};

export const getStoredRefreshToken = (): string | null => {
  if (typeof window === 'undefined') return null;
  return localStorage.getItem('urbanpulse_refresh_token');
};

export const setStoredTokens = (accessToken: string, refreshToken: string) => {
  if (typeof window === 'undefined') return;
  localStorage.setItem('urbanpulse_access_token', accessToken);
  localStorage.setItem('urbanpulse_refresh_token', refreshToken);
};

export const clearStoredTokens = () => {
  if (typeof window === 'undefined') return;
  localStorage.removeItem('urbanpulse_access_token');
  localStorage.removeItem('urbanpulse_refresh_token');
};

// Request Interceptor
apiClient.interceptors.request.use(
  (config: InternalAxiosRequestConfig) => {
    const token = getStoredAccessToken();
    if (token && config.headers) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    
    // Add Tenant ID header if available
    const tenantId = typeof window !== 'undefined' ? localStorage.getItem('urbanpulse_tenant_id') : null;
    if (tenantId && config.headers) {
      config.headers['X-Tenant-ID'] = tenantId;
    }

    return config;
  },
  (error) => Promise.reject(error)
);

// Response Interceptor for Token Refresh & Graceful Error Handling
let isRefreshing = false;
let failedQueue: Array<{
  resolve: (value?: unknown) => void;
  reject: (reason?: unknown) => void;
}> = [];

const processQueue = (error: Error | null, token: string | null = null) => {
  failedQueue.forEach((promise) => {
    if (error) {
      promise.reject(error);
    } else {
      promise.resolve(token);
    }
  });
  failedQueue = [];
};

apiClient.interceptors.response.use(
  (response) => response,
  async (error: AxiosError) => {
    const originalRequest = error.config as InternalAxiosRequestConfig & { _retry?: boolean };

    // Connection / Network Error handling
    if (!error.response) {
      console.warn('[API Gateway] Service temporarily unreachable. Falling back to optimistic client handling.');
      return Promise.reject(new Error('Network error: Unable to connect to UrbanPulse API Gateway.'));
    }

    // 401 Unauthorized handling (Token Refresh Flow)
    if (error.response.status === 401 && !originalRequest._retry) {
      if (isRefreshing) {
        return new Promise((resolve, reject) => {
          failedQueue.push({ resolve, reject });
        })
          .then((token) => {
            if (originalRequest.headers) {
              originalRequest.headers.Authorization = `Bearer ${token}`;
            }
            return apiClient(originalRequest);
          })
          .catch((err) => Promise.reject(err));
      }

      originalRequest._retry = true;
      isRefreshing = true;

      const refreshToken = getStoredRefreshToken();
      if (!refreshToken) {
        clearStoredTokens();
        if (typeof window !== 'undefined' && !window.location.pathname.includes('/login')) {
          toast.error('Session expired. Please log in again.');
          window.location.href = '/login';
        }
        return Promise.reject(error);
      }

      try {
        const { data } = await axios.post(`${APP_CONFIG.apiGatewayUrl}/auth/refresh`, {
          refreshToken,
        });

        const newAccessToken = data.accessToken;
        setStoredTokens(newAccessToken, refreshToken);

        processQueue(null, newAccessToken);
        isRefreshing = false;

        if (originalRequest.headers) {
          originalRequest.headers.Authorization = `Bearer ${newAccessToken}`;
        }
        return apiClient(originalRequest);
      } catch (refreshErr) {
        processQueue(refreshErr as Error, null);
        isRefreshing = false;
        clearStoredTokens();
        if (typeof window !== 'undefined' && !window.location.pathname.includes('/login')) {
          toast.error('Session expired. Please log in again.');
          window.location.href = '/login';
        }
        return Promise.reject(refreshErr);
      }
    }

    return Promise.reject(error);
  }
);
