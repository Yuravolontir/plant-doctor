import { useState } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { Button, HelperText, IconButton, Text, TextInput, useTheme } from 'react-native-paper';
import ChoiceChip from '@/components/ChoiceChip';
import { plantsApi, getErrorMessage } from '@/services/api';
import { scheduleWateringReminder } from '@/services/notificationService';
import { fonts } from '@/theme/theme';
import { ROOMS } from '@/utils/plantHelpers';

export default function EditPlantScreen({ route, navigation }) {
  const { plant } = route.params;
  const { palette } = useTheme();
  const [name, setName] = useState(plant.Name);
  const [room, setRoom] = useState(plant.Room);
  const [frequency, setFrequency] = useState(plant.WateringFrequency);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  // Show the plant's current room even when it is not one of the presets.
  const rooms = plant.Room && !ROOMS.includes(plant.Room) ? [...ROOMS, plant.Room] : ROOMS;

  async function save() {
    if (!name.trim()) {
      setError('Give your plant a name.');
      return;
    }

    setSaving(true);
    setError('');
    try {
      const response = await plantsApi.update(plant.Id, name.trim(), room, frequency);
      const updated = response.data;
      if (updated.WateringFrequency !== plant.WateringFrequency) {
        scheduleWateringReminder(
          updated.Id,
          updated.Name,
          new Date(updated.NextWateringDate),
          updated.Species
        ).catch(() => {});
      }
      navigation.goBack();
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setSaving(false);
    }
  }

  return (
    <ScrollView contentContainerStyle={styles.container} keyboardShouldPersistTaps="handled">
      <TextInput mode="outlined" label="Name" value={name} onChangeText={setName} maxLength={100} />

      <View style={styles.block}>
        <Text variant="titleSmall">Room</Text>
        <View style={styles.chips}>
          {rooms.map((item) => (
            <ChoiceChip
              key={item}
              selected={room === item}
              onPress={() => setRoom(room === item ? null : item)}
            >
              {item}
            </ChoiceChip>
          ))}
        </View>
      </View>

      <View style={styles.block}>
        <Text variant="titleSmall">Water every</Text>
        <View style={[styles.stepper, { borderColor: palette.line, backgroundColor: palette.sheet }]}>
          <IconButton
            icon="minus"
            mode="contained-tonal"
            onPress={() => setFrequency(Math.max(1, frequency - 1))}
            disabled={frequency <= 1}
            accessibilityLabel="Fewer days"
          />
          <View style={styles.stepperValue}>
            <Text style={[styles.days, { color: palette.ink }]}>{frequency}</Text>
            <Text variant="bodyMedium" style={{ color: palette.inkSoft }}>
              {frequency === 1 ? 'day' : 'days'}
            </Text>
          </View>
          <IconButton
            icon="plus"
            mode="contained-tonal"
            onPress={() => setFrequency(Math.min(60, frequency + 1))}
            disabled={frequency >= 60}
            accessibilityLabel="More days"
          />
        </View>
        <Text variant="bodySmall" style={{ color: palette.inkSoft }}>
          Changing it moves the next watering date to match.
        </Text>
      </View>

      {error ? <HelperText type="error">{error}</HelperText> : null}

      <Button mode="contained" onPress={save} loading={saving} disabled={saving} contentStyle={styles.saveContent}>
        Save changes
      </Button>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { padding: 20, gap: 24 },
  block: { gap: 10 },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  stepper: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderWidth: 1,
    borderRadius: 20,
    padding: 8,
  },
  stepperValue: { alignItems: 'center' },
  days: { fontFamily: fonts.display, fontSize: 40, lineHeight: 46 },
  saveContent: { paddingVertical: 6 },
});
