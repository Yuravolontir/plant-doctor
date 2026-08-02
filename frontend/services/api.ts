import axios, { AxiosError } from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { API_URL } from '@/constants/config';

const apiClient = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 30000, // Longer timeout for image uploads
});

// Extract a human-readable error message from any axios error
export function getErrorMessage(error: unknown): string {
  const axiosError = error as AxiosError<{ error?: string; message?: string }>;

  if (axiosError.response) {
    // Server responded with error status
    const serverMessage = axiosError.response.data?.error
      || axiosError.response.data?.message;

    if (serverMessage) return serverMessage;

    switch (axiosError.response.status) {
      case 400: return 'Invalid request. Please check your input.';
      case 401: return 'Session expired. Please log in again.';
      case 403: return 'You do not have permission to do this.';
      case 404: return 'Not found.';
      case 413: return 'Image is too large. Please use a smaller photo.';
      case 429: return 'Too many requests. Please wait a moment.';
      case 500: return 'Server error. Please try again later.';
      default: return `Request failed (${axiosError.response.status}).`;
    }
  }

  if (axiosError.request) {
    // No response received - network/timeout
    if (axiosError.code === 'ECONNABORTED') {
      return 'Request timed out. Please check your connection.';
    }
    return 'Network error. Please check your internet connection.';
  }

  return 'Something went wrong. Please try again.';
}

// Request interceptor - attach JWT token
apiClient.interceptors.request.use(
  async (config) => {
    try {
      const token = await AsyncStorage.getItem('jwt_token');
      if (token) {
        config.headers.Authorization = `Bearer ${token}`;
      }
    } catch (error) {
      console.error('Failed to attach token:', error);
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Called when the server rejects our token, so AuthContext can send the
// user back to the login screen instead of leaving them on a broken screen.
let onUnauthorized: (() => void) | null = null;

export function setUnauthorizedHandler(handler: () => void) {
  onUnauthorized = handler;
}

// Response interceptor - centralize 401 handling
apiClient.interceptors.response.use(
  (response) => response,
  async (error: AxiosError) => {
    if (error.response?.status === 401) {
      // Token invalid/expired - clear stored credentials and log out
      await AsyncStorage.multiRemove(['jwt_token', 'user']);
      onUnauthorized?.();
    }
    return Promise.reject(error);
  }
);

// API Methods
export const authApi = {
  login: (email: string, password: string) =>
    apiClient.post('/api/auth/login', { email, password }),

  register: (email: string, password: string) =>
    apiClient.post('/api/auth/register', { email, password }),
};

export const plantsApi = {
  getAll: () => apiClient.get('/api/plants'),

  getById: (id: number) => apiClient.get(`/api/plants/${id}`),

  // Backend CreatePlantRequest expects { name, photoData (base64) } as JSON
  create: (name: string, photoData: string) =>
    apiClient.post('/api/plants', { name, photoData }),

  update: (id: number, data: { name?: string; wateringFrequency?: number }) =>
    apiClient.put(`/api/plants/${id}`, data),

  delete: (id: number) => apiClient.delete(`/api/plants/${id}`),

  // Backend AnalyzePlantRequest expects { photoData (base64) } as JSON
  analyze: (photoData: string) =>
    apiClient.post('/api/plants/analyze', { photoData }),
};

export const wateringApi = {
  logWatering: (plantId: number, notes?: string) =>
    apiClient.post(`/api/plants/${plantId}/watering`, { notes }),

  getLogs: (plantId: number) =>
    apiClient.get(`/api/plants/${plantId}/watering`),
};

export const notificationsApi = {
  getAll: () => apiClient.get('/api/notifications'),

  create: (plantId: number, type: string, scheduledDate: string) =>
    apiClient.post('/api/notifications', { plantId, type, scheduledDate }),

  delete: (id: number) => apiClient.delete(`/api/notifications/${id}`),

  registerPushToken: (token: string) =>
    apiClient.post('/api/notifications/register-token', { token }),
};

export default apiClient;
