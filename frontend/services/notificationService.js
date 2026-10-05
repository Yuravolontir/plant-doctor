import * as Notifications from 'expo-notifications';
import { Platform } from 'react-native';

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldPlaySound: true,
    shouldSetBadge: false,
    shouldShowBanner: true,
    shouldShowList: true,
  }),
});

export async function requestNotificationPermissions() {
  const permission = await Notifications.requestPermissionsAsync();
  if (permission.status !== 'granted') return false;

  if (Platform.OS === 'android') {
    await Notifications.setNotificationChannelAsync('watering', {
      name: 'Watering reminders',
      importance: Notifications.AndroidImportance.HIGH,
    });
  }
  return true;
}

export async function scheduleWateringReminder(
  plantId,
  plantName,
  wateringDate,
  species
) {
  await cancelPlantReminders(plantId);
  if (wateringDate <= new Date()) return;

  await Notifications.scheduleNotificationAsync({
    content: {
      title: 'Time to water your plant',
      body: `${plantName}${species ? ` (${species})` : ''} needs water.`,
      data: { plantId },
    },
    trigger: {
      type: Notifications.SchedulableTriggerInputTypes.DATE,
      date: wateringDate,
      channelId: 'watering',
    },
  });
}

// Remove reminders already scheduled on this phone for one plant,
// so a plant never has two watering reminders at once.
export async function cancelPlantReminders(plantId) {
  const scheduled = await Notifications.getAllScheduledNotificationsAsync();
  for (const notification of scheduled) {
    if (
      notification.content.data?.plantId === plantId &&
      !notification.content.data?.reminderId
    ) {
      await Notifications.cancelScheduledNotificationAsync(notification.identifier);
    }
  }
}

// A reminder the user created on the Reminders screen.
export async function scheduleCustomReminder(reminderId, plantId, title, body, date) {
  if (date <= new Date()) return;

  await Notifications.scheduleNotificationAsync({
    content: { title, body, data: { plantId, reminderId } },
    trigger: {
      type: Notifications.SchedulableTriggerInputTypes.DATE,
      date,
      channelId: 'watering',
    },
  });
}

export async function cancelCustomReminder(reminderId) {
  const scheduled = await Notifications.getAllScheduledNotificationsAsync();
  for (const notification of scheduled) {
    if (notification.content.data?.reminderId === reminderId) {
      await Notifications.cancelScheduledNotificationAsync(notification.identifier);
    }
  }
}
