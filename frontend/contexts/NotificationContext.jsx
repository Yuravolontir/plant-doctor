import React, { useEffect } from 'react';
import { useAuth } from './AuthContext';
import { navigate } from '@/services/navigation';
import {
  registerPushTokenWithBackend,
  setupNotificationListeners,
} from '@/services/notificationService';

/**
 * Connects notifications to the rest of the app:
 * registers this device with the server after login, and opens the right
 * plant when the user taps a reminder.
 */
export function NotificationProvider({ children }) {
  const { isAuthenticated } = useAuth();

  useEffect(() => {
    // Nothing to do until the user is logged in.
    if (!isAuthenticated) return;

    registerPushTokenWithBackend();

    const stopListening = setupNotificationListeners(
      undefined,
      (response) => {
        const plantId = response.notification.request.content.data?.plantId;
        if (plantId) {
          navigate('PlantDetail', { plantId });
        }
      }
    );

    // Runs when the user logs out, so we don't listen twice after re-login.
    return stopListening;
  }, [isAuthenticated]);

  return children;
}
