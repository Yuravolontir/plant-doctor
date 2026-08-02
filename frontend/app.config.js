export default ({ config }) => {
  // Environment-based configuration
  // Uses EXPO_PUBLIC_API_URL for the backend API URL
  const apiUrl = process.env.EXPO_PUBLIC_API_URL || 'http://localhost:5000';

  return {
    ...config,
    extra: {
      ...config.extra,
      apiUrl,
    },
  };
};
