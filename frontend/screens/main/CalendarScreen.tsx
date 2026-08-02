import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  FlatList,
  Image,
  ActivityIndicator,
} from 'react-native';
import { Calendar, DateData } from 'react-native-calendars';

type MarkedDates = Record<string, any>;
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTheme } from '@/contexts/ThemeContext';
import { Typography, Spacing } from '@/constants/colors';
import { plantsApi, getErrorMessage } from '@/services/api';
import { PlantSummaryDto } from '@/types/api';

export default function CalendarScreen({ navigation }: any) {
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();
  const [plants, setPlants] = useState<PlantSummaryDto[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedDate, setSelectedDate] = useState<string>(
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

  // Build marked dates from plant watering schedules
  const buildMarkedDates = useCallback((): MarkedDates => {
    const marked: MarkedDates = {};

    plants.forEach((plant) => {
      if (!plant.NextWateringDate) return;

      const dateStr = new Date(plant.NextWateringDate).toISOString().split('T')[0];
      const existing = marked[dateStr];

      const count = (existing?.markedDotCount || 0) + 1;
      const isOverdue = plant.DaysUntilWatering < 0;

      marked[dateStr] = {
        selected: dateStr === selectedDate,
        selectedColor: colors.primary,
        dots: [
          {
            key: `watering-${plant.Id}`,
            color: isOverdue ? colors.error : colors.primary,
          },
        ],
        markedDotCount: count,
        customStyles: {
          container: {
            backgroundColor: isOverdue ? `${colors.error}30` : `${colors.primary}30`,
            borderRadius: 6,
          },
        },
      };
    });

    return marked;
  }, [plants, selectedDate, colors]);

  // Get plants that need watering on the selected date
  const getPlantsForDate = useCallback(
    (dateStr: string): PlantSummaryDto[] => {
      return plants.filter((plant) => {
        if (!plant.NextWateringDate) return false;
        const plantDate = new Date(plant.NextWateringDate).toISOString().split('T')[0];
        return plantDate === dateStr;
      });
    },
    [plants]
  );

  const handleDayPress = (day: DateData) => {
    setSelectedDate(day.dateString);
  };

  const formatDateLabel = (dateStr: string) => {
    const date = new Date(dateStr);
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    date.setHours(0, 0, 0, 0);

    const diffDays = Math.round((date.getTime() - today.getTime()) / 86400000);

    if (diffDays === 0) return 'Today';
    if (diffDays === 1) return 'Tomorrow';
    if (diffDays === -1) return 'Yesterday';

    return date.toLocaleDateString('en-US', {
      weekday: 'long',
      month: 'long',
      day: 'numeric',
    });
  };

  const selectedPlants = getPlantsForDate(selectedDate);

  if (loading) {
    return (
      <View style={[styles.container, { backgroundColor: colors.background, paddingTop: Math.max(insets.top || 0, 64) }]}>
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={colors.primary} />
          <Text style={[styles.loadingText, { color: colors.textSecondary }]}>
            Loading calendar...
          </Text>
        </View>
      </View>
    );
  }

  return (
    <View style={[styles.container, { backgroundColor: colors.background, paddingTop: Math.max(insets.top || 0, 64) }]}>
      <View style={styles.header}>
        <Text style={[styles.title, { color: colors.text }]}>Watering Calendar</Text>
      </View>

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
          <View style={[styles.legendDot, { backgroundColor: colors.primary }]} />
          <Text style={[styles.legendText, { color: colors.textSecondary }]}>
            Scheduled
          </Text>
        </View>
        <View style={styles.legendItem}>
          <View style={[styles.legendDot, { backgroundColor: colors.error }]} />
          <Text style={[styles.legendText, { color: colors.textSecondary }]}>
            Overdue
          </Text>
        </View>
      </View>

      {/* Selected date plants */}
      <View style={[styles.dateSection, { backgroundColor: colors.surface }]}>
        <Text style={[styles.dateSectionTitle, { color: colors.text }]}>
          {formatDateLabel(selectedDate)}
        </Text>

        {selectedPlants.length === 0 ? (
          <View style={styles.emptyDateState}>
            <Text style={styles.emptyDateEmoji}>🌿</Text>
            <Text style={[styles.emptyDateText, { color: colors.textSecondary }]}>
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
                  <Image source={{ uri: item.PhotoUrl }} style={styles.plantThumb} />
                ) : (
                  <View style={[styles.plantThumbPlaceholder, { backgroundColor: colors.border }]}>
                    <Text style={styles.plantThumbEmoji}>🌱</Text>
                  </View>
                )}
                <View style={styles.plantInfo}>
                  <Text style={[styles.plantRowName, { color: colors.text }]} numberOfLines={1}>
                    {item.Name}
                  </Text>
                  {item.Species && (
                    <Text style={[styles.plantRowSpecies, { color: colors.textSecondary }]} numberOfLines={1}>
                      {item.Species}
                    </Text>
                  )}
                </View>
                <Text style={[styles.waterBadge, { color: colors.primary }]}>
                  💧 {item.DaysUntilWatering < 0
                    ? `Overdue ${Math.abs(item.DaysUntilWatering)}d`
                    : 'Today'}
                </Text>
              </TouchableOpacity>
            )}
            scrollEnabled={false}
          />
        )}
      </View>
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
