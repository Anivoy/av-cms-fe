import axios from 'axios';
import { useAuthStore } from '@/stores/auth';

const api_url = import.meta.env.VITE_API_URL || 'http://localhost:4000';

export const axiosInstance = axios.create({
  baseURL: api_url,
  headers: {
    'Content-Type': 'application/json',
  },
});

export function setupAxiosInterceptors() {
  axiosInstance.interceptors.request.use(
    (config) => {
      const state = useAuthStore.getState();
      if (state?.token) {
        config.headers.Authorization = `Bearer ${state.token}`;
      }
      return config;
    },
    (error) => Promise.reject(error)
  );

  axiosInstance.interceptors.response.use(
    (response) => response,
    (error) => {
      const { config, response } = error;

      const isLoginRequest = config?.url?.includes('/auth/login');
      const hasToken = !!useAuthStore.getState().token;

      // Skip interceptor if:
      // - it's login request OR
      // - user is not logged in yet
      if (isLoginRequest || !hasToken) {
        return Promise.reject(error);
      }

      if (response?.status === 401) {
        const authStore = useAuthStore.getState();
        authStore.setLogoutReason("unauthorized");
        authStore.clearAuth();
      }

      return Promise.reject(error);
    }
  );
}


