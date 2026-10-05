import { useCallback, useState } from 'react';
import { Alert, ScrollView, StyleSheet, View } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import {
  ActivityIndicator,
  Button,
  Dialog,
  Icon,
  IconButton,
  Portal,
  Text,
  useTheme,
} from 'react-native-paper';
import ChoiceChip from '@/components/ChoiceChip';
import { notificationsApi, plantsApi, getErrorMessage } from '@/services/api';
import {
  cancelCustomReminder,
  requestNotificationPermissions,
  scheduleCustomReminder,
} from '@/services/notificationService';
import ScreenHeader from '@/components/ScreenHeader';
import EmptyState from '@/components/EmptyState';
import PlantPhoto from '@/components/PlantPhoto';
import { formatDate, wateringText } from '@/utils/plantHelpers';

// "Watering" reminders are planned by the server after every watering.
// The user can add these other kinds on top.
const TYPES = [
  { value: 'Fertilize', label: 'Fertilize', icon: 'flask-outline' },
  { value: 'HealthCheck', label: 'Health check', icon: 'stethoscope' },
  { value: 'Repot', label: 'Repot', icon: 'pot-mix-outline' },
  { value: 'Mist', label: 'Mist leaves', icon: 'spray' },
];

const WHEN = [
  { days: 1, label: 'Tomorrow' },
  { days: 3, label: 'In 3 days' },
  { days: 7, label: 'In a week' },
  { days: 30, label: 'In a month' },
];

function typeInfo(type) {
  return TYPES.find((item) => item.value === type) ?? { label: type, icon: 'bell-outline' };
}

export default function RemindersScreen() {
  const { palette } = useTheme();
  const [reminders, setReminders] = useState([]);
  const [plants, setPlants] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [dialogVisible, setDialogVisible] = useState(false);
  const [form, setForm] = useState({ plantId: null, type: 'Fertilize', days: 7 });
  const [saving, setSaving] = useState(false);

  async function loadData() {
    setError('');
    try {
      const [remindersResponse, plantsResponse] = await Promise.all([
        notificationsApi.getAll(),
        plantsApi.getAll(),
      ]);
      setReminders(remindersResponse.data);
      setPlants(plantsResponse.data);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }

  useFocusEffect(
    useCallback(() => {
      loadData();
    }, [])
  );

  function openDialog() {
    setForm({ plantId: plants[0]?.Id ?? null, type: 'Fertilize', days: 7 });
    setDialogVisible(true);
  }

  async function addReminder() {
    const plant = plants.find((item) => item.Id === form.plantId);
    if (!plant) return;

    // 9 in the morning, so the reminder never arrives at night
    const date = new Date();
    date.setDate(date.getDate() + form.days);
    date.setHours(9, 0, 0, 0);

    setSaving(true);
    try {
      const response = await notificationsApi.create(plant.Id, form.type, date.toISOString());
      try {
        if (await requestNotificationPermissions()) {
          await scheduleCustomReminder(
            response.data.Id,
            plant.Id,
            `${typeInfo(form.type).label}: ${plant.Name}`,
            `Time to ${typeInfo(form.type).label.toLowerCase()} your ${plant.Species || 'plant'}.`,
            date
          );
        }
      } catch {
        // Saved on the server even if the phone could not schedule it.
      }
      setDialogVisible(false);
      await loadData();
    } catch (err) {
      Alert.alert('Reminder was not saved', getErrorMessage(err));
    } finally {
      setSaving(false);
    }
  }

  async function deleteReminder(id) {
    try {
      await notificationsApi.delete(id);
      cancelCustomReminder(id).catch(() => {});
      setReminders((current) => current.filter((item) => item.Id !== id));
    } catch (err) {
      Alert.alert('Reminder was not deleted', getErrorMessage(err));
    }
  }

  const planned = reminders.filter((item) => item.Type === 'Watering' && !item.IsSent);
  const custom = reminders.filter((item) => item.Type !== 'Watering');

  return (
    <View style={styles.container}>
      <ScreenHeader
        overline="Do not forget"
        title="Reminders"
        right={
          plants.length > 0 ? (
            <IconButton
              icon="plus"
              mode="contained"
              containerColor={palette.moss}
              iconColor={palette.sheet}
              onPress={openDialog}
              accessibilityLabel="New reminder"
            />
          ) : null
        }
      />

      {loading ? (
        <ActivityIndicator style={styles.loader} size="large" />
      ) : error ? (
        <EmptyState icon="cloud-off-outline" title="Could not load reminders" text={error} actionLabel="Try again" onAction={loadData} />
      ) : (
        <ScrollView contentContainerStyle={styles.content}>
          <Text variant="titleMedium">Your reminders</Text>
          {custom.length === 0 ? (
            <Text variant="bodyMedium" style={{ color: palette.inkSoft }}>
              {plants.length > 0
                ? 'Add reminders for fertilizing, repotting or a health check.'
                : 'Add a plant first, then set reminders for it.'}
            </Text>
          ) : (
            custom.map((item) => {
              const info = typeInfo(item.Type);
              return (
                <View key={item.Id} style={[styles.row, { backgroundColor: palette.sheet, borderColor: palette.line }]}>
                  <View style={[styles.icon, { backgroundColor: palette.mossSoft }]}>
                    <Icon source={info.icon} size={20} color={palette.moss} />
                  </View>
                  <View style={styles.flex}>
                    <Text variant="titleSmall">
                      {info.label}: {item.PlantName}
                    </Text>
                    <Text variant="bodySmall" style={{ color: palette.inkSoft }}>
                      {formatDate(item.ScheduledDate)}
                    </Text>
                  </View>
                  <IconButton
                    icon="close"
                    size={18}
                    onPress={() => deleteReminder(item.Id)}
                    accessibilityLabel={`Delete ${info.label} reminder`}
                  />
                </View>
              );
            })
          )}

          <Text variant="titleMedium" style={styles.sectionTitle}>
            Planned waterings
          </Text>
          <Text variant="bodySmall" style={{ color: palette.inkSoft }}>
            Planned for you after every watering.
          </Text>
          {planned.length === 0 ? (
            <Text variant="bodyMedium" style={{ color: palette.inkSoft }}>
              No waterings planned yet.
            </Text>
          ) : (
            planned.map((item) => (
              <View key={item.Id} style={[styles.row, { backgroundColor: palette.sheet, borderColor: palette.line }]}>
                <PlantPhoto uri={item.PlantPhotoUrl} style={styles.photo} iconSize={18} />
                <View style={styles.flex}>
                  <Text variant="titleSmall">{item.PlantName}</Text>
                  <Text variant="bodySmall" style={{ color: palette.inkSoft }}>
                    {wateringText(item.ScheduledDate)}, {formatDate(item.ScheduledDate)}
                  </Text>
                </View>
                <Icon source="water" size={20} color={palette.rain} />
              </View>
            ))
          )}
        </ScrollView>
      )}

      <Portal>
        <Dialog visible={dialogVisible} onDismiss={() => !saving && setDialogVisible(false)}>
          <Dialog.Title>New reminder</Dialog.Title>
          <Dialog.ScrollArea style={styles.dialogArea}>
            <ScrollView contentContainerStyle={styles.dialogContent}>
              <Text variant="labelLarge">Plant</Text>
              <View style={styles.chips}>
                {plants.map((plant) => (
                  <ChoiceChip
                    key={plant.Id}
                    selected={form.plantId === plant.Id}
                    onPress={() => setForm({ ...form, plantId: plant.Id })}
                  >
                    {plant.Name}
                  </ChoiceChip>
                ))}
              </View>
              <Text variant="labelLarge">What</Text>
              <View style={styles.chips}>
                {TYPES.map((type) => (
                  <ChoiceChip
                    key={type.value}
                    icon={type.icon}
                    selected={form.type === type.value}
                    onPress={() => setForm({ ...form, type: type.value })}
                  >
                    {type.label}
                  </ChoiceChip>
                ))}
              </View>
              <Text variant="labelLarge">When</Text>
              <View style={styles.chips}>
                {WHEN.map((option) => (
                  <ChoiceChip
                    key={option.days}
                    selected={form.days === option.days}
                    onPress={() => setForm({ ...form, days: option.days })}
                  >
                    {option.label}
                  </ChoiceChip>
                ))}
              </View>
            </ScrollView>
          </Dialog.ScrollArea>
          <Dialog.Actions>
            <Button onPress={() => setDialogVisible(false)} disabled={saving}>
              Cancel
            </Button>
            <Button onPress={addReminder} loading={saving} disabled={saving || !form.plantId}>
              Save reminder
            </Button>
          </Dialog.Actions>
        </Dialog>
      </Portal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  loader: { marginTop: 80 },
  content: { paddingHorizontal: 16, paddingBottom: 32, gap: 10 },
  sectionTitle: { marginTop: 18 },
  flex: { flex: 1 },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    padding: 10,
    borderRadius: 16,
    borderWidth: 1,
  },
  icon: { width: 44, height: 44, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  photo: { width: 44, height: 44, borderRadius: 12 },
  dialogArea: { paddingHorizontal: 0, maxHeight: 420 },
  dialogContent: { paddingHorizontal: 24, paddingVertical: 12, gap: 10 },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
});
