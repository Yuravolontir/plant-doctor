import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  FlatList,
  Image,
  ActivityIndicator,
} from 'react-native';
import { Calendar } from 'react-native-calendars';

import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTheme } from '@/contexts/ThemeContext';
import { Typography, Spacing } from '@/constants/colors';
import { plantsApi, getErrorMessage } from '@/services/api';
import { formatRelativeDate, screenTopPadding } from '@/utils/plantHelpers';

export default function CalendarScreen({ navigation }) {
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();
  const [plants, setPlants] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [selectedDate, setSelectedDate] = useState(
    new Date().toISOString().split('T')[0]
  );

  useEffect(() => {
    loadPlants();
  }, []);

  const loadPlants = async () => {
    try {
      setError(null);
      const response = await plantsApi.getAll();
      setPlants(response.data);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  // Which days to highlight in the calendar, and in which colour.
  const buildMarkedDates = () => {
    const marked = {};

    plants.forEach((plant) => {
      if (!plant.NextWateringDate) return;

      const dateStr = new Date(plant.NextWateringDate)
        .toISOString()
        .split('T')[0];
      const isOverdue = plant.DaysUntilWatering < 0;

      // Another plant may already have marked this day — add a dot to the
      // ones that are there instead of replacing them.
      const dotsSoFar = marked[dateStr]?.dots || [];

      marked[dateStr] = {
        selected: dateStr === selectedDate,
        selectedColor: colors.primary,
        dots: [
          ...dotsSoFar,
          {
            key: `plant-${plant.Id}`,
            color: isOverdue ? colors.error : colors.primary,
          },
        ],
      };
    });

    return marked;
  };

  const handleDayPress = (day) => {
    setSelectedDate(day.dateString);
  };

  // Plants due on the day the user tapped.
  const selectedPlants = plants.filter((plant) => {
    if (!plant.NextWateringDate) return false;
    const plantDate = new Date(plant.NextWateringDate)
      .toISOString()
      .split('T')[0];
    return plantDate === selectedDate;
  });

  return (
    <View
      style={[
        styles.container,
        {
          backgroundColor: colors.background,
          paddingTop: screenTopPadding(insets),
        },
      ]}
    >
      <View style={styles.header}>
        <Text style={[styles.title, { color: colors.text }]}>
          Watering Calendar
        </Text>
      </View>

      {loading ? (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={colors.primary} />
          <Text style={[styles.loadingText, { color: colors.textSecondary }]}>
            Loading calendar...
          </Text>
        </View>
      ) : (
        <>
          <Calendar
            onDayPress={handleDayPress}
            markedDates={buildMarkedDates()}
            markingType="multi-dot"
            theme={{
              backgroundColor: colors.background,
              calendarBackground: colors.surface,
              textSectionTitleColor: colors.textSecondary,
              selectedDayTextColor: '#fff',
              todayTextColor: colors.primary,
              dayTextColor: colors.text,
              textDisabledColor: colors.border,
              monthTextColor: colors.text,
              arrowColor: colors.primary,
              textDayFontFamily: 'System',
              textMonthFontFamily: 'System',
              textDayHeaderFontFamily: 'System',
              textDayFontSize: 16,
              textMonthFontSize: 18,
              textDayHeaderFontSize: 13,
            }}
            style={styles.calendar}
          />

          {/* Legend */}
          <View style={styles.legendRow}>
            <View style={styles.legendItem}>
              <View
                style={[styles.legendDot, { backgroundColor: colors.primary }]}
              />
              <Text
                style={[styles.legendText, { color: colors.textSecondary }]}
              >
                Scheduled
              </Text>
            </View>
            <View style={styles.legendItem}>
              <View
                style={[styles.legendDot, { backgroundColor: colors.error }]}
              />
              <Text
                style={[styles.legendText, { color: colors.textSecondary }]}
              >
                Overdue
              </Text>
            </View>
          </View>

          {/* Selected date plants */}
          <View
            style={[styles.dateSection, { backgroundColor: colors.surface }]}
          >
            <Text style={[styles.dateSectionTitle, { color: colors.text }]}>
              {formatRelativeDate(selectedDate)}
            </Text>

            {selectedPlants.length === 0 ? (
              <View style={styles.emptyDateState}>
                <Text style={styles.emptyDateEmoji}>🌿</Text>
                <Text
                  style={[
                    styles.emptyDateText,
                    { color: colors.textSecondary },
                  ]}
                >
                  No plants need watering this day
                </Text>
              </View>
            ) : (
              <FlatList
                data={selectedPlants}
                keyExtractor={(item) => item.Id.toString()}
                renderItem={({ item }) => (
                  <TouchableOpacity
                    style={[
                      styles.plantRow,
                      { borderBottomColor: colors.border },
                    ]}
                    onPress={() =>
                      navigation.navigate('PlantDetail', { plantId: item.Id })
                    }
                  >
                    {item.PhotoUrl ? (
                      <Image
                        source={{ uri: item.PhotoUrl }}
                        style={styles.plantThumb}
                      />
                    ) : (
                      <View
                        style={[
                          styles.plantThumbPlaceholder,
                          { backgroundColor: colors.border },
                        ]}
                      >
                        <Text style={styles.plantThumbEmoji}>🌱</Text>
                      </View>
                    )}
                    <View style={styles.plantInfo}>
                      <Text
                        style={[styles.plantRowName, { color: colors.text }]}
                        numberOfLines={1}
                      >
                        {item.Name}
                      </Text>
                      {item.Species && (
                        <Text
                          style={[
                            styles.plantRowSpecies,
                            { color: colors.textSecondary },
                          ]}
                          numberOfLines={1}
                        >
                          {item.Species}
                        </Text>
                      )}
                    </View>
                    <Text
                      style={[styles.waterBadge, { color: colors.primary }]}
                    >
                      💧{' '}
                      {item.DaysUntilWatering < 0
                        ? `Overdue ${Math.abs(item.DaysUntilWatering)}d`
                        : 'Today'}
                    </Text>
                  </TouchableOpacity>
                )}
                scrollEnabled={false}
              />
            )}
          </View>
        </>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.md,
  },
  title: {
    ...Typography.headlineMedium,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    ...Typography.bodyLarge,
    marginTop: Spacing.md,
  },
  calendar: {
    marginHorizontal: Spacing.md,
    borderRadius: 12,
    marginBottom: Spacing.sm,
  },
  legendRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: Spacing.lg,
    marginBottom: Spacing.sm,
  },
  legendItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.xs,
  },
  legendDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  legendText: {
    ...Typography.bodyMedium,
  },
  dateSection: {
    flex: 1,
    marginHorizontal: Spacing.md,
    borderRadius: 12,
    padding: Spacing.lg,
  },
  dateSectionTitle: {
    ...Typography.titleLarge,
    marginBottom: Spacing.md,
  },
  emptyDateState: {
    alignItems: 'center',
    paddingVertical: Spacing.xl,
  },
  emptyDateEmoji: {
    fontSize: 48,
    marginBottom: Spacing.sm,
  },
  emptyDateText: {
    ...Typography.bodyLarge,
  },
  plantRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: Spacing.md,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  plantThumb: {
    width: 48,
    height: 48,
    borderRadius: 8,
    marginRight: Spacing.md,
  },
  plantThumbPlaceholder: {
    width: 48,
    height: 48,
    borderRadius: 8,
    marginRight: Spacing.md,
    justifyContent: 'center',
    alignItems: 'center',
  },
  plantThumbEmoji: {
    fontSize: 24,
  },
  plantInfo: {
    flex: 1,
  },
  plantRowName: {
    ...Typography.titleMedium,
    marginBottom: 2,
  },
  plantRowSpecies: {
    ...Typography.bodyMedium,
  },
  waterBadge: {
    ...Typography.bodyMedium,
    fontWeight: '600',
  },
});
