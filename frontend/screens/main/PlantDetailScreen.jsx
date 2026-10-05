import { useEffect, useState } from 'react';
import { Alert, Image, ScrollView, StyleSheet } from 'react-native';
import { ActivityIndicator, Button, Card, Text } from 'react-native-paper';
import { plantsApi, wateringApi, getErrorMessage } from '@/services/api';
import {
  requestNotificationPermissions,
  scheduleWateringReminder,
} from '@/services/notificationService';
import { formatDate } from '@/utils/plantHelpers';

export default function PlantDetailScreen({ route, navigation }) {
  const { plantId } = route.params;
  const [plant, setPlant] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  async function loadPlant() {
    setError('');
    try {
      const response = await plantsApi.getById(plantId);
      setPlant(response.data);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadPlant();
  }, [plantId]);

  async function waterPlant() {
    try {
      await wateringApi.logWatering(plantId, 'Watered from the app');
      const response = await plantsApi.getById(plantId);
      const updatedPlant = response.data;
      setPlant(updatedPlant);

      if (await requestNotificationPermissions()) {
        await scheduleWateringReminder(
          updatedPlant.Id,
          updatedPlant.Name,
          new Date(updatedPlant.NextWateringDate),
          updatedPlant.Species
        );
      }
      Alert.alert('Watering saved');
    } catch (err) {
      Alert.alert('Error', getErrorMessage(err));
    }
  }

  function deletePlant() {
    Alert.alert('Delete plant?', 'This action cannot be undone.', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: async () => {
          try {
            await plantsApi.delete(plantId);
            navigation.goBack();
          } catch (err) {
            Alert.alert('Error', getErrorMessage(err));
          }
        },
      },
    ]);
  }

  if (loading) return <ActivityIndicator style={styles.center} size="large" />;
  if (error) return <Text style={styles.center}>{error}</Text>;
  if (!plant) return null;

  return (
    <ScrollView contentContainerStyle={styles.container}>
      {plant.PhotoUrl ? (
        <Image source={{ uri: plant.PhotoUrl }} style={styles.photo} />
      ) : null}

      <Text variant="headlineMedium">{plant.Name}</Text>
      <Text variant="titleMedium">{plant.Species || 'Unknown species'}</Text>

      <Card>
        <Card.Title title="Care" />
        <Card.Content style={styles.details}>
          <Text>Health: {plant.HealthStatus}</Text>
          <Text>Water every {plant.WateringFrequency} days</Text>
          <Text>Last watered: {formatDate(plant.LastWateredDate)}</Text>
          <Text>Next watering: {formatDate(plant.NextWateringDate)}</Text>
          <Text>Light: {plant.LightRequirement || 'Unknown'}</Text>
          <Text>Humidity: {plant.HumidityRequirement || 'Unknown'}</Text>
          <Text>Temperature: {plant.TemperatureRequirement || 'Unknown'}</Text>
        </Card.Content>
      </Card>

      <Button mode="contained" onPress={waterPlant}>I watered this plant</Button>
      <Button textColor="#b00020" onPress={deletePlant}>Delete plant</Button>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { padding: 20, gap: 16 },
  center: { flex: 1, textAlign: 'center', marginTop: 80 },
  photo: { width: '100%', height: 280, borderRadius: 12 },
  details: { gap: 8 },
});
