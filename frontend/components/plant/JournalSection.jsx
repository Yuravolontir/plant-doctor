import { useEffect, useState } from 'react';
import { Alert, Pressable, StyleSheet, View } from 'react-native';
import { Image } from 'expo-image';
import {
  ActivityIndicator,
  Button,
  Dialog,
  Portal,
  Text,
  TextInput,
  useTheme,
} from 'react-native-paper';
import { photosApi, getErrorMessage } from '@/services/api';
import { choosePhoto } from '@/services/imageHelper';
import { fonts } from '@/theme/theme';
import { formatDate } from '@/utils/plantHelpers';

// "3 weeks after the first photo" style labels for the timeline.
function ageLabel(date, firstDate) {
  const days = Math.round((new Date(date) - new Date(firstDate)) / 86400000);
  if (days < 1) return 'Day one';
  if (days < 14) return `Day ${days + 1}`;
  if (days < 60) return `Week ${Math.floor(days / 7) + 1}`;
  return `Month ${Math.floor(days / 30) + 1}`;
}

// Growth journal: a timeline of photos, newest first.
export default function JournalSection({ plant, onChanged, onMessage }) {
  const { palette } = useTheme();
  const [photos, setPhotos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [draft, setDraft] = useState(null); // photo waiting for a note
  const [note, setNote] = useState('');
  const [saving, setSaving] = useState(false);

  async function loadPhotos() {
    try {
      const response = await photosApi.getAll(plant.Id);
      setPhotos(response.data);
    } catch (err) {
      onMessage(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadPhotos();
  }, [plant.Id]);

  async function startAdding() {
    try {
      const photo = await choosePhoto('New journal photo');
      if (photo) {
        setNote('');
        setDraft(photo);
      }
    } catch (err) {
      onMessage(err.message);
    }
  }

  async function savePhoto() {
    setSaving(true);
    try {
      const response = await photosApi.add(plant.Id, draft.base64, note.trim());
      setPhotos((current) => [response.data, ...current]);
      setDraft(null);
      onChanged(); // the newest photo becomes the cover
      onMessage('Photo added to the journal.');
    } catch (err) {
      onMessage(getErrorMessage(err));
    } finally {
      setSaving(false);
    }
  }

  function confirmDelete(photo) {
    Alert.alert('Delete this photo?', formatDate(photo.TakenAt), [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: async () => {
          try {
            await photosApi.delete(plant.Id, photo.Id);
            setPhotos((current) => current.filter((item) => item.Id !== photo.Id));
          } catch (err) {
            onMessage(getErrorMessage(err));
          }
        },
      },
    ]);
  }

  if (loading) return <ActivityIndicator style={styles.loader} />;

  const firstDate = photos.length ? photos[photos.length - 1].TakenAt : null;

  return (
    <View style={styles.container}>
      <Button mode="outlined" icon="camera-plus-outline" onPress={startAdding}>
        Add a photo
      </Button>

      {photos.length === 0 ? (
        <Text variant="bodyMedium" style={{ color: palette.inkSoft }}>
          Take a photo every few weeks to see how {plant.Name} grows.
        </Text>
      ) : (
        photos.map((photo, index) => (
          <View key={photo.Id} style={styles.entry}>
            {/* Timeline rail */}
            <View style={styles.rail}>
              <View style={[styles.dot, { backgroundColor: palette.moss }]} />
              {index < photos.length - 1 ? (
                <View style={[styles.line, { backgroundColor: palette.line }]} />
              ) : null}
            </View>
            <Pressable
              style={styles.entryBody}
              onLongPress={() => confirmDelete(photo)}
              accessibilityHint="Long press to delete"
            >
              <Text style={[styles.age, { color: palette.ink }]}>
                {ageLabel(photo.TakenAt, firstDate)}
              </Text>
              <Text variant="bodySmall" style={{ color: palette.inkSoft }}>
                {formatDate(photo.TakenAt)}
              </Text>
              <Image source={{ uri: photo.PhotoUrl }} style={styles.photo} contentFit="cover" transition={200} />
              {photo.Note ? <Text variant="bodyMedium">{photo.Note}</Text> : null}
            </Pressable>
          </View>
        ))
      )}

      <Portal>
        <Dialog visible={!!draft} onDismiss={() => !saving && setDraft(null)}>
          <Dialog.Title>New journal entry</Dialog.Title>
          <Dialog.Content style={styles.dialog}>
            {draft ? <Image source={{ uri: draft.uri }} style={styles.preview} contentFit="cover" /> : null}
            <TextInput
              mode="outlined"
              label="Note (optional)"
              placeholder="New leaf unfurling"
              value={note}
              onChangeText={setNote}
              maxLength={300}
            />
          </Dialog.Content>
          <Dialog.Actions>
            <Button onPress={() => setDraft(null)} disabled={saving}>
              Cancel
            </Button>
            <Button onPress={savePhoto} loading={saving} disabled={saving}>
              Save photo
            </Button>
          </Dialog.Actions>
        </Dialog>
      </Portal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { gap: 16, paddingTop: 12 },
  loader: { marginTop: 24 },
  entry: { flexDirection: 'row', gap: 14 },
  rail: { width: 12, alignItems: 'center' },
  dot: { width: 12, height: 12, borderRadius: 6, marginTop: 6 },
  line: { width: 2, flex: 1, marginTop: 4 },
  entryBody: { flex: 1, gap: 6, paddingBottom: 20 },
  age: { fontFamily: fonts.display, fontSize: 18 },
  photo: { width: '100%', aspectRatio: 4 / 3, borderRadius: 16, marginTop: 4 },
  dialog: { gap: 12 },
  preview: { width: '100%', height: 180, borderRadius: 12 },
});
