import React, { createContext, useContext, useEffect, useRef } from 'react';
import { useAuth } from './AuthContext';
import {
  registerPushTokenWithBackend,
  setupNotificationListeners,
  scheduleWateringReminder,
  cancelScheduledNotification,
  getScheduledNotifications,
} from '@/services/notificationService';

interface NotificationContextType {
  scheduleReminder: (
    plantId: number,
    plantName: string,
    wateringDate: Date,
    species?: string
  ) => Promise<string | null>;
  cancelReminder: (identifier: string) => Promise<void>;
  getScheduled: () => Promise<number>;
}

const NotificationContext = createContext<NotificationContextType | undefined>(undefined);

export function NotificationProvider({ children }: { children: React.ReactNode }) {
  const { isAuthenticated } = useAuth();
  const navigationRef = useRef<any>(null);

  useEffect(() => {
    if (!isAuthenticated) return;

    // Register push token when user logs in
    registerPushTokenWithBackend();

    // Set up listeners for notification taps
    const cleanup = setupNotificationListeners(
      undefined,
      (response) => {
        // Navigate to plant detail when notification is tapped
        const plantId = response.notification.request.content.data?.plantId;
        if (plantId && navigationRef.current) {
          navigationRef.current.navigate('PlantDetail', { plantId });
        }
      }
    );

    return cleanup;
  }, [isAuthenticated]);

  const scheduleReminder = async (
    plantId: number,
    plantName: string,
    wateringDate: Date,
    species?: string
  ) => {
    return scheduleWateringReminder({ plantId, plantName, wateringDate, species });
  };

  const cancelReminder = async (identifier: string) => {
    return cancelScheduledNotification(identifier);
  };

  const getScheduled = async () => {
    const notifications = await getScheduledNotifications();
    return notifications.length;
  };

  return (
    <NotificationContext.Provider
      value={{ scheduleReminder, cancelReminder, getScheduled }}
    >
      {children}
    </NotificationContext.Provider>
  );
}

export function useNotifications() {
  const context = useContext(NotificationContext);
  if (!context) {
    throw new Error('useNotifications must be used within NotificationProvider');
  }
  return context;
}
