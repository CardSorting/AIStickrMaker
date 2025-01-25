import axios, { 
  AxiosInstance, 
  AxiosRequestConfig, 
  AxiosResponse, 
  AxiosError,
  InternalAxiosRequestConfig,
  AxiosRequestHeaders
} from 'axios';
import { supabase } from '@/lib/auth/supabase';

interface RetryConfig extends InternalAxiosRequestConfig {
  _retry?: boolean;
}

export class AuthenticatedHttpClient {
  private static instance: AuthenticatedHttpClient;
  private axiosInstance: AxiosInstance;
  private refreshPromise: Promise<string | null> | null = null;

  private constructor() {
    this.axiosInstance = axios.create({
      baseURL: import.meta.env.VITE_API_URL,
      timeout: 30000,
      headers: {
        'Content-Type': 'application/json',
      },
    });

    this.setupInterceptors();
  }

  static getInstance(): AuthenticatedHttpClient {
    if (!AuthenticatedHttpClient.instance) {
      AuthenticatedHttpClient.instance = new AuthenticatedHttpClient();
    }
    return AuthenticatedHttpClient.instance;
  }

  private async getAuthToken(): Promise<string | null> {
    try {
      // First try to get current session
      const { data: { session: currentSession } } = await supabase.auth.getSession();
      
      if (!currentSession) {
        return null;
      }

      // Check if token needs refresh (refresh 5 minutes before expiry)
      const expiresAt = new Date(currentSession.expires_at! * 1000);
      const timeUntilExpiry = expiresAt.getTime() - Date.now();
      
      if (timeUntilExpiry < 300000) { // 5 minutes
        // Try to refresh the session
        const { data: { session: refreshedSession } } = await supabase.auth.refreshSession();
        return refreshedSession?.access_token ?? null;
      }

      return currentSession.access_token;
    } catch (error) {
      console.error('Failed to get auth token:', error);
      return null;
    }
  }

  private setupInterceptors(): void {
    // Request interceptor
    this.axiosInstance.interceptors.request.use(
      async (config: InternalAxiosRequestConfig) => {
        try {
          const token = await this.getAuthToken();
          if (!token) {
            console.warn('No valid token found, redirecting to auth');
            window.location.href = '/auth';
            return Promise.reject(new Error('No valid session'));
          }
          config.headers = config.headers || {};
          config.headers['Authorization'] = `Bearer ${token}`;
          return config;
        } catch (error) {
          console.error('Request interceptor error:', error);
          return Promise.reject(error);
        }
      },
      (error: AxiosError) => {
        console.error('Request interceptor rejection:', error);
        return Promise.reject(error);
      }
    );

    // Response interceptor
    this.axiosInstance.interceptors.response.use(
      (response: AxiosResponse) => {
        try {
          // Check for auth warnings
          const authWarning = response.headers['x-auth-warning'];
          if (authWarning) {
            console.warn('Auth warning from server:', authWarning);
          }

          // Check for new token
          const newToken = response.headers['x-new-token'];
          if (newToken) {
            console.log('Received new token from server');
            // Update token in Supabase auth store
            supabase.auth.setSession({
              access_token: newToken,
              refresh_token: '', // Server doesn't send refresh token
            }).catch(error => {
              console.error('Failed to update session:', error);
            });
          }
          return response;
        } catch (error) {
          console.error('Response interceptor error:', error);
          return response; // Continue with response even if token handling fails
        }
      },
      async (error: AxiosError) => {
        const originalRequest = error.config as RetryConfig | undefined;
        
        if (originalRequest && error.response?.status === 401 && !originalRequest._retry) {
          originalRequest._retry = true;
          console.log('Attempting to recover from 401 error');

          try {
            // Ensure only one refresh attempt at a time
            if (!this.refreshPromise) {
              this.refreshPromise = this.getAuthToken();
            }

            const newToken = await this.refreshPromise;
            if (newToken && originalRequest.headers) {
              console.log('Got new token, retrying request');
              originalRequest.headers['Authorization'] = `Bearer ${newToken}`;
              return this.axiosInstance(originalRequest);
            } else {
              console.warn('No new token available, redirecting to auth');
              window.location.href = '/auth';
            }
          } catch (refreshError) {
            console.error('Token refresh failed:', refreshError);
            window.location.href = '/auth';
          } finally {
            this.refreshPromise = null;
          }
        }

        // Handle other errors
        const errorResponse: {
          status?: number;
          data?: any;
          message: string;
          details?: string;
        } = {
          status: error.response?.status,
          data: error.response?.data,
          message: error.message,
          details: (error.response?.data as { details?: string })?.details,
        };

        return Promise.reject(errorResponse);
      }
    );
  }

  // Public methods for making HTTP requests
  async get<T>(url: string, config?: AxiosRequestConfig): Promise<T> {
    const response = await this.axiosInstance.get<T>(url, config);
    return response.data;
  }

  async post<T>(url: string, data?: any, config?: AxiosRequestConfig): Promise<T> {
    const response = await this.axiosInstance.post<T>(url, data, config);
    return response.data;
  }

  async put<T>(url: string, data?: any, config?: AxiosRequestConfig): Promise<T> {
    const response = await this.axiosInstance.put<T>(url, data, config);
    return response.data;
  }

  async delete<T>(url: string, config?: AxiosRequestConfig): Promise<T> {
    const response = await this.axiosInstance.delete<T>(url, config);
    return response.data;
  }

  async patch<T>(url: string, data?: any, config?: AxiosRequestConfig): Promise<T> {
    const response = await this.axiosInstance.patch<T>(url, data, config);
    return response.data;
  }
}

// Export singleton instance
export const authenticatedHttpClient = AuthenticatedHttpClient.getInstance();
