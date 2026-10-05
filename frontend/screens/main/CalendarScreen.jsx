import { useCallback, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { Calendar } from 'react-native-calendars';
import { ActivityIndicator, Icon, Text, useTheme } from 'react-native-paper';
import { plantsApi, getErrorMessage } from '@/services/api';
import ScreenHeader from '@/components/ScreenHeader';
import PlantPhoto from '@/components/PlantPhoto';
import EmptyState from '@/components/EmptyState';
import { fonts } from '@/theme/theme';
import { daysUntil, formatDate } from '@/utils/plantHelpers';

// "2026-10-05" in local time
function dateKey(date) {
  const d = new Date(date);
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${d.getFullYear()}-${month}-${day}`;
}

const DAYS_AHEAD = 90;

// Every future watering day of a plant: the next one, then every N days.
// An overdue plant shows up on today.
function wateringDays(plant) {
  if (!plant.NextWateringDate) return [];
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  let next = new Date(plant.NextWateringDate);
  if (next < today) next = today;

  const days = [];
  const last = today.getTime() + DAYS_AHEAD * 86400000;
  while (next.getTime() <= last) {
    days.push(dateKey(next));
    next = new Date(next.getTime() + plant.WateringFrequency * 86400000);
  }
  return days;
}

export default function CalendarScreen({ navigation }) {
  const { palette, dark } = useTheme();
  const [plants, setPlants] = useState([]);
  const [selectedDate, setSelectedDate] = useState(dateKey(new Date()));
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

  // date -> plants to water that day
  const schedule = {};
  for (const plant of plants) {
    for (const day of wateringDays(plant)) {
      (schedule[day] ??= []).push(plant);
    }
  }

  const today = dateKey(new Date());
  const markedDates = {};
  for (const [day, dayPlants] of Object.entries(schedule)) {
    markedDates[day] = {
      marked: true,
      dotColor: day === today && dayPlants.some((p) => daysUntil(p.NextWateringDate) < 0)
        ? palette.ochre
        : palette.rain,
    };
  }
  markedDates[selectedDate] = {
    ...markedDates[selectedDate],
    selected: true,
    selectedColor: palette.moss,
  };

  const plantsForDay = schedule[selectedDate] ?? [];

  const calendarTheme = {
    calendarBackground: palette.sheet,
    dayTextColor: palette.ink,
    monthTextColor: palette.ink,
    textSectionTitleColor: palette.inkSoft,
    todayTextColor: palette.moss,
    arrowColor: palette.moss,
    textDisabledColor: palette.line,
    selectedDayTextColor: palette.sheet,
    textDayFontFamily: fonts.regular,
    textMonthFontFamily: fonts.display,
    textDayHeaderFontFamily: fonts.medium,
    textMonthFontSize: 20,
  };

  return (
    <View style={styles.container}>
      <ScreenHeader overline="Watering plan" title="Calendar" />

      {loading ? (
        <ActivityIndicator style={styles.loader} size="large" />
      ) : error ? (
        <EmptyState icon="cloud-off-outline" title="Could not load the calendar" text={error} actionLabel="Try again" onAction={loadPlants} />
      ) : (
        <ScrollView contentContainerStyle={styles.content}>
          <View style={[styles.calendarFrame, { borderColor: palette.line }]}>
            <Calendar
              key={dark ? 'dark' : 'light'}
              theme={calendarTheme}
              markedDates={markedDates}
              onDayPress={(day) => setSelectedDate(day.dateString)}
              firstDay={1}
              enableSwipeMonths
            />
          </View>

          <Text variant="titleMedium" style={styles.dayTitle}>
            {selectedDate === today ? 'Today' : formatDate(`${selectedDate}T12:00:00`)}
          </Text>

          {plantsForDay.length === 0 ? (
            <Text variant="bodyMedium" style={{ color: palette.inkSoft }}>
              Nothing to water on this day.
            </Text>
          ) : (
            plantsForDay.map((plant) => {
              const overdue = selectedDate === today && daysUntil(plant.NextWateringDate) < 0;
              return (
                <Pressable
                  key={plant.Id}
                  style={[styles.row, { backgroundColor: palette.sheet, borderColor: palette.line }]}
                  onPress={() => navigation.navigate('PlantDetail', { plantId: plant.Id })}
                >
                  <PlantPhoto uri={plant.PhotoUrl} style={styles.photo} iconSize={20} />
                  <View style={styles.flex}>
                    <Text variant="titleMedium">{plant.Name}</Text>
                    <Text variant="bodySmall" style={{ color: overdue ? palette.ochre : palette.inkSoft }}>
                      {overdue ? 'Overdue, water as soon as you can' : `Every ${plant.WateringFrequency} days`}
                    </Text>
                  </View>
                  <Icon source="water" size={20} color={overdue ? palette.ochre : palette.rain} />
                </Pressable>
              );
            })
          )}
        </ScrollView>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  loader: { marginTop: 80 },
  content: { paddingHorizontal: 16, paddingBottom: 32, gap: 10 },
  calendarFrame: { borderWidth: 1, borderRadius: 20, overflow: 'hidden', paddingBottom: 6 },
  dayTitle: { marginTop: 14 },
  flex: { flex: 1 },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    padding: 10,
    borderRadius: 16,
    borderWidth: 1,
  },
  photo: { width: 48, height: 48, borderRadius: 12 },
});
