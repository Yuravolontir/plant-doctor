import * as Notifications from 'expo-notifications';
import Constants from 'expo-constants';
import { Platform } from 'react-native';
import { notificationsApi } from './api';

// Configure how notifications appear when app is in foreground
Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldPlaySound: true,
    shouldSetBadge: false,
    shouldShowBanner: true,
    shouldShowList: true,
  }),
});

/**
 * Request notification permissions.
 * Returns true if granted.
 */
export async function requestNotificationPermissions(): Promise<boolean> {
  const { status: existingStatus } = await Notifications.getPermissionsAsync();
  let finalStatus = existingStatus;

  if (existingStatus !== 'granted') {
    const { status } = await Notifications.requestPermissionsAsync();
    finalStatus = status;
  }

  if (finalStatus !== 'granted') {
    return false;
  }

  // Android requires a notification channel
  if (Platform.OS === 'android') {
    await Notifications.setNotificationChannelAsync('watering-reminders', {
      name: 'Watering Reminders',
      importance: Notifications.AndroidImportance.HIGH,
      vibrationPattern: [0, 250, 250, 250],
      lightColor: '#4CAF50',
    });
  }

  return true;
}

/**
 * Get the Expo push token for this device.
 * Returns null if permissions not granted or running on simulator.
 */
export async function getExpoPushToken(): Promise<string | null> {
  try {
    const hasPermission = await requestNotificationPermissions();
    if (!hasPermission) {
      console.warn('Notification permissions not granted');
      return null;
    }

    // Requires a real EAS project id; unavailable in Expo Go.
    const projectId = Constants.expoConfig?.extra?.eas?.projectId;
    if (!projectId || !/^[0-9a-f-]{36}$/i.test(projectId)) {
      console.info(
        'Push notifications need a development build (skipped in Expo Go).'
      );
      return null;
    }

    const token = await Notifications.getExpoPushTokenAsync({ projectId });
    return token.data;
  } catch (error) {
    // Expected in Expo Go — local notifications still work.
    console.info('Push token unavailable:', (error as Error).message);
    return null;
  }
}

/**
 * Register the device's push token with the backend.
 */
export async function registerPushTokenWithBackend(): Promise<void> {
  const token = await getExpoPushToken();
  if (!token) return;

  try {
    await notificationsApi.registerPushToken(token);
    console.log('Push token registered with backend');
  } catch (error) {
    console.error('Failed to register push token:', error);
  }
}

export interface ScheduleOptions {
  plantId: number;
  plantName: string;
  wateringDate: Date;
  species?: string;
}

/**
 * Schedule a local watering reminder notification.
 * Returns the notification identifier, or null on failure.
 */
export async function scheduleWateringReminder(
  options: ScheduleOptions
): Promise<string | null> {
  const { plantId, plantName, wateringDate, species } = options;

  try {
    // Don't schedule if the date is in the past
    if (wateringDate.getTime() < Date.now()) {
      console.warn('Cannot schedule notification in the past');
      return null;
    }

    const identifier = await Notifications.scheduleNotificationAsync({
      content: {
        title: '🌱 Time to water your plant!',
        body: `${plantName}${species ? ` (${species})` : ''} needs watering today.`,
        data: { plantId, type: 'watering_reminder' },
        sound: 'default',
      },
      trigger: {
        type: Notifications.SchedulableTriggerInputTypes.DATE,
        date: wateringDate,
        channelId: 'watering-reminders',
      },
    });

    return identifier;
  } catch (error) {
    console.error('Failed to schedule notification:', error);
    return null;
  }
}

/**
 * Cancel a scheduled notification by identifier.
 */
export async function cancelScheduledNotification(identifier: string): Promise<void> {
  try {
    await Notifications.cancelScheduledNotificationAsync(identifier);
  } catch (error) {
    console.error('Failed to cancel notification:', error);
  }
}

/**
 * Cancel all scheduled notifications.
 */
export async function cancelAllScheduledNotifications(): Promise<void> {
  try {
    await Notifications.cancelAllScheduledNotificationsAsync();
  } catch (error) {
    console.error('Failed to cancel all notifications:', error);
  }
}

/**
 * Get all scheduled notifications.
 */
export async function getScheduledNotifications(): Promise<
  Notifications.NotificationRequest[]
> {
  try {
    return await Notifications.getAllScheduledNotificationsAsync();
  } catch (error) {
    console.error('Failed to get scheduled notifications:', error);
    return [];
  }
}

/**
 * Set up a listener for incoming notifications (when app is open).
 * Returns an unsubscribe function.
 */
export function setupNotificationListeners(
  onNotificationReceived?: (notification: Notifications.Notification) => void,
  onNotificationTapped?: (response: Notifications.NotificationResponse) => void
): () => void {
  const receivedSubscription = Notifications.addNotificationReceivedListener(
    (notification) => {
      console.log('Notification received:', notification);
      onNotificationReceived?.(notification);
    }
  );

  const tappedSubscription = Notifications.addNotificationResponseReceivedListener(
    (response) => {
      console.log('Notification tapped:', response);
      onNotificationTapped?.(response);
    }
  );

  return () => {
    receivedSubscription.remove();
    tappedSubscription.remove();
  };
}
