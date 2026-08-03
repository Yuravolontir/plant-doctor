import React, { useState, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  FlatList,
  ActivityIndicator,
  RefreshControl,
  Image,
} from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTheme } from '@/contexts/ThemeContext';
import { Typography, Spacing } from '@/constants/colors';
import { plantsApi, getErrorMessage } from '@/services/api';
import { healthColor } from '@/utils/plantHelpers';

export default function MyPlantsScreen({ navigation }) {
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();

  const [plants, setPlants] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState(null);
  // Photos whose URL failed to load — we show the emoji for those instead.
  const [failedPhotos, setFailedPhotos] = useState(new Set());

  // Runs every time this screen comes into view, so a plant added on
  // another screen shows up without pulling to refresh.
  useFocusEffect(
    useCallback(() => {
      loadPlants();
    }, [])
  );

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

  const onRefresh = async () => {
    setRefreshing(true);
    await loadPlants();
    setRefreshing(false);
  };

  /**
   * How urgent this plant's watering is, as a label and a colour.
   */
  const wateringStatus = (days) => {
    if (days < 0) {
      return { label: `Overdue by ${Math.abs(days)}d`, color: colors.error };
    }
    if (days === 0) {
      return { label: 'Water today', color: colors.warning };
    }
    if (days <= 2) {
      return { label: `Water in ${days}d`, color: colors.warning };
    }
    return { label: `Water in ${days}d`, color: colors.primary };
  };

  const renderPlantCard = ({ item }) => {
    const watering = wateringStatus(item.DaysUntilWatering);
    const hasPhoto = item.PhotoUrl && !failedPhotos.has(item.Id);

    return (
      <TouchableOpacity
        style={[
          styles.plantCard,
          { backgroundColor: colors.surface, borderColor: colors.border },
        ]}
        onPress={() => navigation.navigate('PlantDetail', { plantId: item.Id })}
        activeOpacity={0.7}
      >
        <View style={styles.plantCardLeft}>
          {hasPhoto ? (
            <Image
              source={{ uri: item.PhotoUrl }}
              style={styles.plantPhoto}
              // A broken link shouldn't leave an empty square.
              onError={() =>
                setFailedPhotos((prev) => new Set(prev).add(item.Id))
              }
            />
          ) : (
            <View
              style={[
                styles.plantPhotoPlaceholder,
                { backgroundColor: colors.border },
              ]}
            >
              <Text style={styles.plantEmoji}>🌱</Text>
            </View>
          )}
        </View>

        <View style={styles.plantCardRight}>
          <View style={styles.plantHeader}>
            <Text
              style={[styles.plantName, { color: colors.text }]}
              numberOfLines={1}
            >
              {item.Name}
            </Text>
            {item.Species ? (
              <Text
                style={[styles.plantSpecies, { color: colors.textSecondary }]}
                numberOfLines={1}
              >
                {item.Species}
              </Text>
            ) : null}
          </View>

          <View style={styles.plantStatus}>
            <View
              style={[
                styles.healthBadge,
                { backgroundColor: healthColor(item.HealthStatus, colors) },
              ]}
            >
              <Text style={styles.healthText}>
                {item.HealthStatus === 'Healthy' ? '✓' : '⚠'}
              </Text>
            </View>

            {item.NextWateringDate ? (
              <View
                style={[
                  styles.wateringBadge,
                  { backgroundColor: watering.color },
                ]}
              >
                <Text style={styles.wateringText}>{watering.label}</Text>
              </View>
            ) : null}
          </View>
        </View>
      </TouchableOpacity>
    );
  };

  const renderEmptyState = () => (
    <View style={styles.emptyState}>
      <Text style={styles.emptyEmoji}>🌱</Text>
      <Text style={[styles.emptyTitle, { color: colors.text }]}>
        No plants yet
      </Text>
      <Text style={[styles.emptySubtitle, { color: colors.textSecondary }]}>
        Add your first plant to get started!
      </Text>
      <TouchableOpacity
        style={[styles.emptyButton, { backgroundColor: colors.primary }]}
        onPress={() => navigation.navigate('AddPlant')}
      >
        <Text style={styles.emptyButtonText}>+ Add Your First Plant</Text>
      </TouchableOpacity>
    </View>
  );

  const renderErrorState = () => (
    <View style={styles.errorState}>
      <Text style={styles.errorEmoji}>😕</Text>
      <Text style={[styles.errorTitle, { color: colors.text }]}>
        Oops! Something went wrong
      </Text>
      <Text style={[styles.errorMessage, { color: colors.textSecondary }]}>
        {error}
      </Text>
      <TouchableOpacity
        style={[styles.retryButton, { backgroundColor: colors.primary }]}
        onPress={loadPlants}
      >
        <Text style={styles.retryButtonText}>Try Again</Text>
      </TouchableOpacity>
    </View>
  );

  return (
    <View
      style={[
        styles.container,
        {
          backgroundColor: colors.background,
          // Keep the header clear of the notch / Dynamic Island.
          paddingTop: Math.max(insets.top || 0, 64),
        },
      ]}
    >
      <View style={styles.header}>
        <Text style={[styles.title, { color: colors.text }]}>My Plants</Text>
        <TouchableOpacity
          style={[styles.addButton, { backgroundColor: colors.primary }]}
          onPress={() => navigation.navigate('AddPlant')}
        >
          <Text style={styles.addButtonText}>+ Add New</Text>
        </TouchableOpacity>
      </View>

      {loading ? (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={colors.primary} />
          <Text style={[styles.loadingText, { color: colors.textSecondary }]}>
            Loading your plants...
          </Text>
        </View>
      ) : error ? (
        renderErrorState()
      ) : (
        <FlatList
          data={plants}
          renderItem={renderPlantCard}
          keyExtractor={(item) => item.Id.toString()}
          contentContainerStyle={plants.length === 0 && styles.emptyList}
          ListEmptyComponent={renderEmptyState}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={onRefresh}
              tintColor={colors.primary}
              colors={[colors.primary]}
            />
          }
          showsVerticalScrollIndicator={false}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.md,
  },
  title: {
    ...Typography.headlineMedium,
  },
  addButton: {
    borderRadius: 20,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
  },
  addButtonText: {
    ...Typography.labelLarge,
    color: '#fff',
    fontWeight: 'bold',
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
  emptyList: {
    flex: 1,
  },
  plantCard: {
    flexDirection: 'row',
    alignItems: 'center',
    marginHorizontal: Spacing.lg,
    marginVertical: Spacing.sm,
    padding: Spacing.md,
    borderRadius: 12,
    borderWidth: 1,
    overflow: 'hidden',
  },
  plantCardLeft: {
    marginRight: Spacing.md,
  },
  plantPhoto: {
    width: 80,
    height: 80,
    borderRadius: 8,
    resizeMode: 'cover',
  },
  plantPhotoPlaceholder: {
    width: 80,
    height: 80,
    borderRadius: 8,
    justifyContent: 'center',
    alignItems: 'center',
  },
  plantEmoji: {
    fontSize: 40,
  },
  plantCardRight: {
    flex: 1,
    justifyContent: 'center',
  },
  plantHeader: {
    marginBottom: Spacing.sm,
  },
  plantName: {
    ...Typography.titleMedium,
    marginBottom: Spacing.xs,
  },
  plantSpecies: {
    ...Typography.bodyMedium,
  },
  plantStatus: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
  },
  healthBadge: {
    borderRadius: 12,
    paddingHorizontal: Spacing.sm,
    paddingVertical: Spacing.xs,
    minWidth: 24,
    alignItems: 'center',
  },
  healthText: {
    ...Typography.bodyMedium,
    color: '#fff',
    fontWeight: 'bold',
  },
  wateringBadge: {
    borderRadius: 12,
    paddingHorizontal: Spacing.sm,
    paddingVertical: Spacing.xs,
  },
  wateringText: {
    ...Typography.bodyMedium,
    color: '#fff',
    fontWeight: '600',
  },
  emptyState: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: Spacing.xl,
  },
  emptyEmoji: {
    fontSize: 64,
    marginBottom: Spacing.md,
  },
  emptyTitle: {
    ...Typography.headlineMedium,
    marginBottom: Spacing.sm,
  },
  emptySubtitle: {
    ...Typography.bodyLarge,
    marginBottom: Spacing.xl,
    textAlign: 'center',
  },
  emptyButton: {
    borderRadius: 8,
    paddingHorizontal: Spacing.xl,
    paddingVertical: Spacing.md,
  },
  emptyButtonText: {
    ...Typography.titleMedium,
    color: '#fff',
    fontWeight: 'bold',
  },
  errorState: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: Spacing.xl,
  },
  errorEmoji: {
    fontSize: 64,
    marginBottom: Spacing.md,
  },
  errorTitle: {
    ...Typography.headlineMedium,
    marginBottom: Spacing.sm,
  },
  errorMessage: {
    ...Typography.bodyLarge,
    marginBottom: Spacing.xl,
    textAlign: 'center',
  },
  retryButton: {
    borderRadius: 8,
    paddingHorizontal: Spacing.xl,
    paddingVertical: Spacing.md,
  },
  retryButtonText: {
    ...Typography.titleMedium,
    color: '#fff',
    fontWeight: 'bold',
  },
});
