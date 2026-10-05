import { useEffect, useState } from 'react';
import { Alert, FlatList, StyleSheet, View } from 'react-native';
import { ActivityIndicator, Button, Card, Dialog, Portal, RadioButton, Text } from 'react-native-paper';
import { notificationsApi, plantsApi, getErrorMessage } from '@/services/api';
import { formatDate } from '@/utils/plantHelpers';

export default function RemindersScreen() {
  const [reminders, setReminders] = useState([]);
  const [plants, setPlants] = useState([]);
  const [selectedPlantId, setSelectedPlantId] = useState('');
  const [dialogVisible, setDialogVisible] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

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

  useEffect(() => {
    loadData();
  }, []);

  async function addReminder() {
    const plant = plants.find((item) => String(item.Id) === selectedPlantId);
    if (!plant) return;

    const date = plant.NextWateringDate || new Date().toISOString();
    try {
      await notificationsApi.create(plant.Id, 'Watering', date);
      setDialogVisible(false);
      setSelectedPlantId('');
      await loadData();
    } catch (err) {
      Alert.alert('Error', getErrorMessage(err));
    }
  }

  async function deleteReminder(id) {
    try {
      await notificationsApi.delete(id);
      setReminders((current) => current.filter((item) => item.Id !== id));
    } catch (err) {
      Alert.alert('Error', getErrorMessage(err));
    }
  }

  if (loading) return <ActivityIndicator style={styles.center} size="large" />;

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text variant="headlineMedium">Watering Reminders</Text>
        <Button mode="contained" onPress={() => setDialogVisible(true)}>Create</Button>
      </View>

      <Text style={styles.description}>
        These dates are saved in the database. Deleting a reminder does not
        delete the plant.
      </Text>

      {error ? <Text style={styles.error}>{error}</Text> : null}

      <FlatList
        data={reminders}
        keyExtractor={(item) => String(item.Id)}
        contentContainerStyle={styles.list}
        ListEmptyComponent={<Text>No saved watering reminders.</Text>}
        renderItem={({ item }) => (
          <Card style={styles.card}>
            <Card.Title
              title={item.PlantName || 'Plant'}
              subtitle={`Water on ${formatDate(item.ScheduledDate)}`}
            />
            <Card.Actions>
              <Button onPress={() => deleteReminder(item.Id)}>
                Delete reminder
              </Button>
            </Card.Actions>
          </Card>
        )}
      />

      <Portal>
        <Dialog visible={dialogVisible} onDismiss={() => setDialogVisible(false)}>
          <Dialog.Title>Create watering reminder</Dialog.Title>
          <Dialog.Content>
            <Text>Select a plant. Its next watering date will be saved.</Text>
            <RadioButton.Group
              value={selectedPlantId}
              onValueChange={setSelectedPlantId}
            >
              {plants.map((plant) => (
                <RadioButton.Item
                  key={plant.Id}
                  label={plant.Name}
                  value={String(plant.Id)}
                />
              ))}
            </RadioButton.Group>
          </Dialog.Content>
          <Dialog.Actions>
            <Button onPress={() => setDialogVisible(false)}>Cancel</Button>
            <Button onPress={addReminder} disabled={!selectedPlantId}>Save</Button>
          </Dialog.Actions>
        </Dialog>
      </Portal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, paddingTop: 60 },
  center: { flex: 1, marginTop: 80 },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
  },
  list: { padding: 16, flexGrow: 1 },
  description: { paddingHorizontal: 16, paddingTop: 8 },
  card: { marginBottom: 8 },
  error: { color: '#b00020', padding: 16 },
});
