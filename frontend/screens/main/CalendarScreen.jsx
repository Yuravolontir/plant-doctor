import { useEffect, useState } from 'react';
import { FlatList, StyleSheet, View } from 'react-native';
import { Calendar } from 'react-native-calendars';
import { ActivityIndicator, Card, Text } from 'react-native-paper';
import { plantsApi, getErrorMessage } from '@/services/api';

function dateKey(date) {
  return date ? date.slice(0, 10) : '';
}

export default function CalendarScreen({ navigation }) {
  const [plants, setPlants] = useState([]);
  const [selectedDate, setSelectedDate] = useState(dateKey(new Date().toISOString()));
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  async function loadPlants() {
    try {
      const response = await plantsApi.getAll();
      setPlants(response.data);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadPlants();
  }, []);

  const markedDates = {};
  for (const plant of plants) {
    const day = dateKey(plant.NextWateringDate);
    if (day) markedDates[day] = { marked: true };
  }
  markedDates[selectedDate] = {
    ...markedDates[selectedDate],
    selected: true,
  };

  const plantsForDay = plants.filter(
    (plant) => dateKey(plant.NextWateringDate) === selectedDate
  );

  if (loading) return <ActivityIndicator style={styles.center} size="large" />;
  if (error) return <Text style={styles.center}>{error}</Text>;

  return (
    <View style={styles.container}>
      <Text variant="headlineMedium" style={styles.title}>Watering Calendar</Text>
      <Calendar
        markedDates={markedDates}
        onDayPress={(day) => setSelectedDate(day.dateString)}
      />
      <FlatList
        data={plantsForDay}
        keyExtractor={(item) => String(item.Id)}
        contentContainerStyle={styles.list}
        ListEmptyComponent={<Text>No plants need water on this day.</Text>}
        renderItem={({ item }) => (
          <Card
            style={styles.card}
            onPress={() => navigation.navigate('PlantDetail', { plantId: item.Id })}
          >
            <Card.Title title={item.Name} subtitle={item.Species} />
          </Card>
        )}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, paddingTop: 60 },
  center: { flex: 1, textAlign: 'center', marginTop: 80 },
  title: { paddingHorizontal: 16, marginBottom: 12 },
  list: { padding: 16, flexGrow: 1 },
  card: { marginBottom: 8 },
});
