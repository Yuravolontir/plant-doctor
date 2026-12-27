import Constants from 'expo-constants';

// Where the app looks for the backend, in order:
//   1. EXPO_PUBLIC_API_URL — set in .env for local development
//   2. extra.apiUrl from app.json — baked into release builds
//   3. the deployed server
// Never fall back to localhost: on a phone that points at the phone itself.
export const API_URL =
  process.env.EXPO_PUBLIC_API_URL ||
  Constants.expoConfig?.extra?.apiUrl ||
  'https://plant-doctor-h43i.onrender.com';

export const APP_CONFIG = {
  name: 'Plant Doctor',
  version: '1.0.0',
  description: 'Your AI Plant Care Assistant',
};
