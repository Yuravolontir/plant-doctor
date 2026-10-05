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
