import axios from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { API_URL } from '@/constants/config';

const apiClient = axios.create({
  baseURL: API_URL,
  headers: { 'Content-Type': 'application/json' },
  timeout: 30000, // generous, because photo uploads are large
});

/**
 * Turn any axios failure into a sentence we can show the user.
 */
export function getErrorMessage(axiosError) {
  // The server answered, but with an error status.
  if (axiosError.response) {
    const serverMessage =
      axiosError.response.data?.error || axiosError.response.data?.message;

    if (serverMessage) return serverMessage;

    switch (axiosError.response.status) {
      case 400:
        return 'Invalid request. Please check your input.';
      case 401:
        return 'Session expired. Please log in again.';
      case 403:
        return 'You do not have permission to do this.';
      case 404:
        return 'Not found.';
      case 413:
        return 'Image is too large. Please use a smaller photo.';
      case 429:
        return 'Too many requests. Please wait a moment.';
      case 500:
        return 'Server error. Please try again later.';
      default:
        return `Request failed (${axiosError.response.status}).`;
    }
  }

  // The request went out but nothing came back.
  if (axiosError.request) {
    if (axiosError.code === 'ECONNABORTED') {
      return 'Request timed out. Please check your connection.';
    }
    return 'Network error. Please check your internet connection.';
  }

  return 'Something went wrong. Please try again.';
}

// Runs before every request: attach the login token so screens never
// have to think about it.
apiClient.interceptors.request.use(async (config) => {
  try {
    const token = await AsyncStorage.getItem('jwt_token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
  } catch (error) {
    console.error('Failed to attach token:', error);
  }
  return config;
});

// AuthContext registers a callback here so it can log the user out
// when the server stops accepting our token.
let onUnauthorized = null;

export function setUnauthorizedHandler(handler) {
  onUnauthorized = handler;
}

// Runs after every response: a 401 means our token is no longer valid.
apiClient.interceptors.response.use(
  (response) => response,
  async (error) => {
    if (error.response?.status === 401) {
      await AsyncStorage.multiRemove(['jwt_token', 'user']);
      onUnauthorized?.();
    }
    return Promise.reject(error);
  }
);

export const authApi = {
  login: (email, password) =>
    apiClient.post('/api/auth/login', { email, password }),

  register: (email, password) =>
    apiClient.post('/api/auth/register', { email, password }),
};

export const plantsApi = {
  getAll: () => apiClient.get('/api/plants'),

  getById: (id) => apiClient.get(`/api/plants/${id}`),

  // The photo travels as base64 text inside JSON.
  create: (name, photoData, room) =>
    apiClient.post('/api/plants', { name, photoData, room }, { timeout: 90000 }),

  update: (id, name, room, wateringFrequency) =>
    apiClient.put(`/api/plants/${id}`, { name, room, wateringFrequency }),

  delete: (id) => apiClient.delete(`/api/plants/${id}`),
};

export const wateringApi = {
  logWatering: (plantId, notes) =>
    apiClient.post(`/api/plants/${plantId}/watering`, { notes }),

  getHistory: (plantId) => apiClient.get(`/api/plants/${plantId}/watering`),
};

export const healthApi = {
  getAll: (plantId) => apiClient.get(`/api/plants/${plantId}/health-checks`),

  // Uploading and diagnosing a photo can take a while.
  check: (plantId, photoData) =>
    apiClient.post(
      `/api/plants/${plantId}/health-checks`,
      { photoData },
      { timeout: 90000 }
    ),
};

export const photosApi = {
  getAll: (plantId) => apiClient.get(`/api/plants/${plantId}/photos`),

  add: (plantId, photoData, note) =>
    apiClient.post(
      `/api/plants/${plantId}/photos`,
      { photoData, note },
      { timeout: 60000 }
    ),

  delete: (plantId, photoId) =>
    apiClient.delete(`/api/plants/${plantId}/photos/${photoId}`),
};

export const statsApi = {
  get: () => apiClient.get('/api/stats'),
};

export const notificationsApi = {
  getAll: () => apiClient.get('/api/notifications'),

  create: (plantId, type, scheduledDate) =>
    apiClient.post('/api/notifications', { plantId, type, scheduledDate }),

  delete: (id) => apiClient.delete(`/api/notifications/${id}`),
};
