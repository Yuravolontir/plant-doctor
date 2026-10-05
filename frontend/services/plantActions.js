import * as Haptics from 'expo-haptics';
import { plantsApi, wateringApi } from '@/services/api';
import {
  requestNotificationPermissions,
  scheduleWateringReminder,
} from '@/services/notificationService';

// Log a watering, then set a phone reminder for the next one.
// Returns the updated plant from the server.
export async function waterPlant(plantId, notes) {
  await wateringApi.logWatering(plantId, notes);
  Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});

  const response = await plantsApi.getById(plantId);
  const plant = response.data;

  try {
    if (await requestNotificationPermissions()) {
      await scheduleWateringReminder(
        plant.Id,
        plant.Name,
        new Date(plant.NextWateringDate),
        plant.Species
      );
    }
  } catch {
    // The watering is saved even if the phone reminder could not be set.
  }

  return plant;
}
