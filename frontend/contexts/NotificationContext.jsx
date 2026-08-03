import React, { createContext, useContext, useEffect } from 'react';
import { useAuth } from './AuthContext';
import { navigate } from '@/services/navigation';
import {
  registerPushTokenWithBackend,
  setupNotificationListeners,
  scheduleWateringReminder,
  cancelScheduledNotification,
  getScheduledNotifications,
} from '@/services/notificationService';

const NotificationContext = createContext(undefined);

export function NotificationProvider({ children }) {
  const { isAuthenticated } = useAuth();

  useEffect(() => {
    if (!isAuthenticated) return;

    // Register push token when user logs in
    registerPushTokenWithBackend();

    // Set up listeners for notification taps
    const cleanup = setupNotificationListeners(
      undefined,
      (response) => {
        // Open the plant this reminder is about
        const plantId = response.notification.request.content.data?.plantId;
        if (plantId) {
          navigate('PlantDetail', { plantId });
        }
      }
    );

    return cleanup;
  }, [isAuthenticated]);

  const scheduleReminder = async (
  plantId,
  plantName,
  wateringDate,
  species) =>
  {
    return scheduleWateringReminder({ plantId, plantName, wateringDate, species });
  };

  const cancelReminder = async (identifier) => {
    return cancelScheduledNotification(identifier);
  };

  const getScheduled = async () => {
    const notifications = await getScheduledNotifications();
    return notifications.length;
  };

  return (
    <NotificationContext.Provider
      value={{ scheduleReminder, cancelReminder, getScheduled }}>
      
      {children}
    </NotificationContext.Provider>);

}

export function useNotifications() {
  const context = useContext(NotificationContext);
  if (!context) {
    throw new Error('useNotifications must be used within NotificationProvider');
  }
  return context;
}
