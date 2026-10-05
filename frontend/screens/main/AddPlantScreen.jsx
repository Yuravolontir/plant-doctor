import { useState } from 'react';
import { Alert, Image, ScrollView, StyleSheet } from 'react-native';
import { Button, Text, TextInput } from 'react-native-paper';
import { plantsApi, getErrorMessage } from '@/services/api';
import { takePhoto, pickFromGallery } from '@/services/imageHelper';

export default function AddPlantScreen({ navigation }) {
  const [photo, setPhoto] = useState(null);
  const [name, setName] = useState('');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  async function choosePhoto(getPhoto) {
    setError('');
    try {
      const selectedPhoto = await getPhoto();
      if (selectedPhoto) setPhoto(selectedPhoto);
    } catch (err) {
      setError(getErrorMessage(err));
    }
  }

  async function savePlant() {
    if (!photo || !name.trim()) {
      setError('Choose a photo and enter a name.');
      return;
    }

    setSaving(true);
    setError('');
    try {
      // The backend uploads the photo and asks Plant.id to identify it.
      await plantsApi.create(name.trim(), photo.base64);
      Alert.alert('Plant added');
      navigation.goBack();
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setSaving(false);
    }
  }

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Text variant="headlineSmall">Add a plant</Text>

      {photo ? (
        <Image source={{ uri: photo.uri }} style={styles.photo} />
      ) : (
        <Text>First choose a clear photo of the plant.</Text>
      )}

      <Button mode="contained" onPress={() => choosePhoto(takePhoto)}>
        Take photo
      </Button>
      <Button mode="outlined" onPress={() => choosePhoto(pickFromGallery)}>
        Choose from gallery
      </Button>

      <TextInput label="Plant name" value={name} onChangeText={setName} />
      {error ? <Text style={styles.error}>{error}</Text> : null}

      <Button mode="contained" onPress={savePlant} loading={saving}>
        Save and identify plant
      </Button>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { padding: 20, gap: 16 },
  photo: { width: '100%', height: 280, borderRadius: 12 },
  error: { color: '#b00020' },
});
