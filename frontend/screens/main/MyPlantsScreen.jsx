import { useCallback, useState } from 'react';
import { Alert, FlatList, Image, StyleSheet, View } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { Button, Card, Text, ActivityIndicator } from 'react-native-paper';
import { plantsApi, getErrorMessage } from '@/services/api';
import { useAuth } from '@/contexts/AuthContext';

export default function MyPlantsScreen({ navigation }) {
  const { logout } = useAuth();
  const [plants, setPlants] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  async function loadPlants() {
    setError('');
    try {
      const response = await plantsApi.getAll();
      setPlants(response.data);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }

  useFocusEffect(
    useCallback(() => {
      loadPlants();
    }, [])
  );

  function renderPlant({ item }) {
    return (
      <Card
        style={styles.card}
        onPress={() => navigation.navigate('PlantDetail', { plantId: item.Id })}
      >
        <Card.Content style={styles.row}>
          {item.PhotoUrl ? (
            <Image source={{ uri: item.PhotoUrl }} style={styles.photo} />
          ) : (
            <View style={styles.photoPlaceholder} />
          )}
          <View style={styles.info}>
            <Text variant="titleMedium">{item.Name}</Text>
            <Text>{item.Species || 'Unknown species'}</Text>
            <Text>Health: {item.HealthStatus}</Text>
            <Text>
              Watering: {item.DaysUntilWatering <= 0
                ? 'Today'
                : `in ${item.DaysUntilWatering} days`}
            </Text>
          </View>
        </Card.Content>
      </Card>
    );
  }

  function confirmLogout() {
    Alert.alert('Log out?', 'You will return to the login screen.', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Log out', onPress: logout },
    ]);
  }

  if (loading) {
    return <ActivityIndicator style={styles.center} size="large" />;
  }

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text variant="headlineMedium">My Plants</Text>
        <View style={styles.actions}>
          <Button onPress={confirmLogout}>Log out</Button>
          <Button mode="contained" onPress={() => navigation.navigate('AddPlant')}>
            Add
          </Button>
        </View>
      </View>

      {error ? (
        <View style={styles.message}>
          <Text>{error}</Text>
          <Button onPress={loadPlants}>Try again</Button>
        </View>
      ) : (
        <FlatList
          data={plants}
          renderItem={renderPlant}
          keyExtractor={(item) => String(item.Id)}
          contentContainerStyle={styles.list}
          ListEmptyComponent={
            <View style={styles.message}>
              <Text>No plants yet.</Text>
              <Button onPress={() => navigation.navigate('AddPlant')}>
                Add your first plant
              </Button>
            </View>
          }
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, paddingTop: 60 },
  center: { flex: 1 },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
  },
  actions: { flexDirection: 'row', alignItems: 'center' },
  list: { padding: 16, flexGrow: 1 },
  card: { marginBottom: 12 },
  row: { flexDirection: 'row', gap: 12 },
  photo: { width: 90, height: 90, borderRadius: 8 },
  photoPlaceholder: { width: 90, height: 90, borderRadius: 8, backgroundColor: '#ddd' },
  info: { flex: 1, gap: 4 },
  message: { flex: 1, justifyContent: 'center', alignItems: 'center', gap: 8 },
});
