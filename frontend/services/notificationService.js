import * as Notifications from 'expo-notifications';
import { Platform } from 'react-native';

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
export async function requestNotificationPermissions() {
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
 * Schedule a local watering reminder notification.
 * Returns the notification identifier, or null on failure.
 */
export async function scheduleWateringReminder(
  plantId,
  plantName,
  wateringDate,
  species
) {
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
 * List reminders currently scheduled on this device.
 */
export async function getScheduledNotifications() {
  try {
    return await Notifications.getAllScheduledNotificationsAsync();
  } catch (error) {
    console.error('Failed to read scheduled notifications:', error);
    return [];
  }
}

/**
 * Set up a listener for incoming notifications (when app is open).
 * Returns an unsubscribe function.
 */
export function setupNotificationListeners(onReceived, onTapped) {
  const receivedSubscription = Notifications.addNotificationReceivedListener(
    (notification) => onReceived?.(notification)
  );

  const tappedSubscription =
    Notifications.addNotificationResponseReceivedListener((response) =>
      onTapped?.(response)
    );

  // Call this to stop listening (used when the user logs out).
  return () => {
    receivedSubscription.remove();
    tappedSubscription.remove();
  };
}
