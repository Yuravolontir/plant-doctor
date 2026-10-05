import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { Image } from 'expo-image';
import { Button, HelperText, Icon, Text, TextInput, useTheme } from 'react-native-paper';
import ChoiceChip from '@/components/ChoiceChip';
import { plantsApi, getErrorMessage } from '@/services/api';
import { choosePhoto } from '@/services/imageHelper';
import BusyOverlay from '@/components/BusyOverlay';
import { ROOMS } from '@/utils/plantHelpers';

const BUSY_MESSAGES = [
  'Uploading your photo',
  'Identifying the species',
  'Checking the leaves for problems',
  'Planning the watering schedule',
];

export default function AddPlantScreen({ navigation }) {
  const { palette } = useTheme();
  const [photo, setPhoto] = useState(null);
  const [name, setName] = useState('');
  const [room, setRoom] = useState(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  async function selectPhoto() {
    setError('');
    try {
      const selected = await choosePhoto('Photo of your plant');
      if (selected) setPhoto(selected);
    } catch (err) {
      setError(err.message || getErrorMessage(err));
    }
  }

  async function savePlant() {
    if (!photo) {
      setError('Add a photo first. It is used to identify the plant.');
      return;
    }
    if (!name.trim()) {
      setError('Give your plant a name.');
      return;
    }

    setSaving(true);
    setError('');
    try {
      // The backend uploads the photo and asks Plant.id to identify it.
      const response = await plantsApi.create(name.trim(), photo.base64, room);
      navigation.replace('PlantDetail', { plantId: response.data.Id, isNew: true });
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setSaving(false);
    }
  }

  return (
    <ScrollView contentContainerStyle={styles.container} keyboardShouldPersistTaps="handled">
      <Pressable
        onPress={selectPhoto}
        style={[
          styles.photoFrame,
          { borderColor: palette.moss, backgroundColor: palette.mossSoft },
          photo && styles.photoFrameFilled,
        ]}
        accessibilityRole="button"
        accessibilityLabel={photo ? 'Change photo' : 'Add a photo'}
      >
        {photo ? (
          <Image source={{ uri: photo.uri }} style={StyleSheet.absoluteFill} contentFit="cover" />
        ) : (
          <View style={styles.photoPrompt}>
            <Icon source="camera-plus-outline" size={40} color={palette.moss} />
            <Text variant="titleMedium">Add a photo</Text>
            <Text variant="bodyMedium" style={[styles.center, { color: palette.inkSoft }]}>
              Fill the frame with leaves in daylight for the best result.
            </Text>
          </View>
        )}
      </Pressable>
      {photo ? (
        <Button icon="camera-retake-outline" onPress={selectPhoto} style={styles.change}>
          Change photo
        </Button>
      ) : null}

      <TextInput
        mode="outlined"
        label="Name"
        placeholder="e.g. Monty"
        value={name}
        onChangeText={setName}
        maxLength={100}
      />

      <View style={styles.roomBlock}>
        <Text variant="titleSmall">Where does it live?</Text>
        <View style={styles.chips}>
          {ROOMS.map((item) => (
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

      {error ? <HelperText type="error">{error}</HelperText> : null}

      <Button
        mode="contained"
        icon="leaf"
        onPress={savePlant}
        disabled={saving}
        contentStyle={styles.saveContent}
      >
        Identify and save
      </Button>
      <Text variant="bodySmall" style={[styles.center, { color: palette.inkSoft }]}>
        Plant.id recognises the species and checks its health from this photo.
      </Text>

      <BusyOverlay visible={saving} messages={BUSY_MESSAGES} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { padding: 20, gap: 16, paddingBottom: 48 },
  photoFrame: {
    height: 320,
    borderRadius: 24,
    borderWidth: 2,
    borderStyle: 'dashed',
    overflow: 'hidden',
    alignItems: 'center',
    justifyContent: 'center',
  },
  photoFrameFilled: { borderWidth: 0 },
  photoPrompt: { alignItems: 'center', gap: 8, paddingHorizontal: 40 },
  change: { alignSelf: 'center', marginTop: -8 },
  center: { textAlign: 'center' },
  roomBlock: { gap: 10 },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  saveContent: { paddingVertical: 8 },
});
