// API Configuration
// IMPORTANT: When testing on a phone, use your computer's LAN IP (not localhost)
// Computer's localhost is unreachable from the phone.
// To find your IP: run `ipconfig` in PowerShell, look for IPv4 Address (e.g. 192.168.x.x or 10.0.0.x)
export const API_URL =
  process.env.EXPO_PUBLIC_API_URL ||
  (__DEV__ ? 'http://10.0.0.2:5000' : 'https://plant-doctor-api.somee.com');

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
