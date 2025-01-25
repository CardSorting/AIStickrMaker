import axios, { 
  AxiosInstance, 
  AxiosRequestConfig, 
  AxiosResponse, 
  AxiosError,
  InternalAxiosRequestConfig,
  AxiosRequestHeaders
} from 'axios';
import { useAuth } from '@/providers/SupabaseAuthProvider';

interface RetryConfig extends InternalAxiosRequestConfig {
  _retry?: boolean;
}

export class AuthenticatedHttpClient {
  private static instance: AuthenticatedHttpClient;
  private axiosInstance: AxiosInstance;
  private refreshPromise: Promise<string | null> | null = null;
  private tokenGetter: () => Promise<string | null>;

  private constructor(tokenGetter: () => Promise<string | null>) {
    this.tokenGetter = tokenGetter;
    this.axiosInstance = axios.create({
      baseURL: import.meta.env.VITE_API_URL,
      timeout: 30000,
      headers: {
        'Content-Type': 'application/json',
      },
    });

    this.setupInterceptors();
  }

  static getInstance(tokenGetter: () => Promise<string | null>): AuthenticatedHttpClient {
    if (!AuthenticatedHttpClient.instance) {
      AuthenticatedHttpClient.instance = new AuthenticatedHttpClient(tokenGetter);
    }
    return AuthenticatedHttpClient.instance;
  }

  private async getAuthToken(): Promise<string | null> {
    return this.tokenGetter();
  }

  private setupInterceptors(): void {
    // Request interceptor
    this.axiosInstance.interceptors.request.use(
      async (config: InternalAxiosRequestConfig) => {
        const token = await this.getAuthToken();
        if (token) {
          config.headers = config.headers || {};
          config.headers['Authorization'] = `Bearer ${token}`;
        }
        return config;
      },
      (error: AxiosError) => {
        return Promise.reject(error);
      }
    );

    // Response interceptor
    this.axiosInstance.interceptors.response.use(
      (response: AxiosResponse) => {
        // Check for new token in response headers
        const newToken = response.headers['x-new-token'];
        if (newToken) {
          // Update token in local storage
          localStorage.setItem('supabase.auth.token', newToken);
        }
        return response;
      },
      async (error: AxiosError) => {
        const originalRequest = error.config as RetryConfig | undefined;
        
        if (originalRequest && error.response?.status === 401 && !originalRequest._retry) {
          originalRequest._retry = true;

          // Ensure only one refresh attempt at a time
          if (!this.refreshPromise) {
            this.refreshPromise = this.getAuthToken();
          }

          try {
            const newToken = await this.refreshPromise;
            if (newToken && originalRequest.headers) {
              originalRequest.headers['Authorization'] = `Bearer ${newToken}`;
              return this.axiosInstance(originalRequest);
            }
          } finally {
            this.refreshPromise = null;
          }
        }

        // Handle other errors
        const errorResponse = {
          status: error.response?.status,
          data: error.response?.data,
          message: error.message,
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

// Create a hook to get the authenticated client
export function useAuthenticatedHttpClient() {
  const { getToken } = useAuth();
  return AuthenticatedHttpClient.getInstance(getToken);
}
