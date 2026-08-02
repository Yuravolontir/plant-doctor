import Constants from 'expo-constants';

// Where the app looks for the backend, in order:
//   1. EXPO_PUBLIC_API_URL — set in .env for local development
//   2. extra.apiUrl from app.json — baked into release builds
//   3. the deployed server
// Never fall back to localhost: on a phone that points at the phone itself.
export const API_URL =
  process.env.EXPO_PUBLIC_API_URL ||
  (Constants.expoConfig?.extra?.apiUrl as string | undefined) ||
  'http://plantdoctor.somee.com';

// App Configuration
export const APP_CONFIG = {
  name: 'Plant Doctor',
  version: '1.0.0',
  description: 'Your AI Plant Care Assistant',
};

// Plant.id API Configuration
export const PLANT_ID_CONFIG = {
  apiKey: process.env.PLANT_ID_API_KEY || '',
  baseUrl: 'https://api.plant.id',
};

// Notification Configuration
export const NOTIFICATION_CONFIG = {
  wateringReminder: 'watering_reminder',
  healthCheck: 'health_check',
};

// Validation
export const VALIDATION = {
  email: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
  password: {
    minLength: 8,
    requireUppercase: true,
    requireLowercase: true,
    requireNumber: true,
  },
  plantName: {
    minLength: 2,
    maxLength: 50,
  },
};

// Pagination
export const PAGINATION = {
  defaultPageSize: 20,
  maxPageSize: 100,
};
