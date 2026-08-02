import React, { useState, useEffect, useCallback } from 'react';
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
import { plantsApi } from '@/services/api';
import { PlantSummaryDto } from '@/types/api';

export default function MyPlantsScreen({ navigation }: any) {
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();
  const [plants, setPlants] = useState<PlantSummaryDto[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  // Track plants whose photo failed to load, so we can show the emoji instead
  const [failedPhotos, setFailedPhotos] = useState<Set<number>>(new Set());

  // Reload plants every time the screen gains focus
  // (e.g. after returning from AddPlant screen)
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
    } catch (err: any) {
      console.error('Failed to load plants:', err);
      setError(err.response?.data?.error || 'Failed to load plants');
    } finally {
      setLoading(false);
    }
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await loadPlants();
    setRefreshing(false);
  };

  const renderPlantCard = ({ item }: { item: PlantSummaryDto }) => {
    const daysUntilWatering = item.DaysUntilWatering;
    const isWateringSoon = daysUntilWatering <= 2 && daysUntilWatering >= 0;
    const isOverdue = daysUntilWatering < 0;
    const showPhoto = item.PhotoUrl && !failedPhotos.has(item.Id);

    return (
      <TouchableOpacity
        style={[styles.plantCard, { backgroundColor: colors.surface, borderColor: colors.border }]}
        onPress={() => navigation.navigate('PlantDetail', { plantId: item.Id })}
        activeOpacity={0.7}
      >
        <View style={styles.plantCardLeft}>
          {showPhoto ? (
            <Image
              source={{ uri: item.PhotoUrl }}
              style={styles.plantPhoto}
              onError={() => setFailedPhotos((prev) => new Set(prev).add(item.Id))}
            />
          ) : (
            <View style={[styles.plantPhotoPlaceholder, { backgroundColor: colors.border }]}>
              <Text style={styles.plantEmoji}>🌱</Text>
            </View>
          )}
        </View>

        <View style={styles.plantCardRight}>
          <View style={styles.plantHeader}>
            <Text style={[styles.plantName, { color: colors.text }]} numberOfLines={1}>
              {item.Name}
            </Text>
            {item.Species && (
              <Text style={[styles.plantSpecies, { color: colors.textSecondary }]} numberOfLines={1}>
                {item.Species}
              </Text>
            )}
          </View>

          <View style={styles.plantStatus}>
            <View style={[
              styles.healthBadge,
              {
                backgroundColor: item.HealthStatus === 'Healthy'
                  ? colors.success
                  : item.HealthStatus === 'Warning'
                  ? colors.warning
                  : colors.error
              }
            ]}>
              <Text style={styles.healthText}>
                {item.HealthStatus === 'Healthy' ? '✓' : '⚠'}
              </Text>
            </View>

            {item.NextWateringDate && (
              <View style={[
                styles.wateringBadge,
                { backgroundColor: isOverdue ? colors.error : isWateringSoon ? colors.warning : colors.primary }
              ]}>
                <Text style={styles.wateringText}>
                  {isOverdue
                    ? `Overdue by ${Math.abs(daysUntilWatering)}d`
                    : daysUntilWatering === 0
                    ? 'Water today'
                    : `Water in ${daysUntilWatering}d`
                  }
                </Text>
              </View>
            )}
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

  if (loading) {
    return (
      <View style={[styles.container, { backgroundColor: colors.background, paddingTop: Math.max(insets.top || 0, 64) }]}>
        <View style={styles.header}>
          <Text style={[styles.title, { color: colors.text }]}>My Plants</Text>
          <TouchableOpacity
            style={[styles.addButton, { backgroundColor: colors.primary }]}
            onPress={() => navigation.navigate('AddPlant')}
          >
            <Text style={styles.addButtonText}>+ Add New</Text>
          </TouchableOpacity>
        </View>
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={colors.primary} />
          <Text style={[styles.loadingText, { color: colors.textSecondary }]}>
            Loading your plants...
          </Text>
        </View>
      </View>
    );
  }

  return (
    <View style={[styles.container, { backgroundColor: colors.background, paddingTop: Math.max(insets.top || 0, 64) }]}>
      <View style={styles.header}>
        <Text style={[styles.title, { color: colors.text }]}>My Plants</Text>
        <TouchableOpacity
          style={[styles.addButton, { backgroundColor: colors.primary }]}
          onPress={() => navigation.navigate('AddPlant')}
        >
          <Text style={styles.addButtonText}>+ Add New</Text>
        </TouchableOpacity>
      </View>

      {error ? renderErrorState() : (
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
    borderBottomWidth: 1,
    borderBottomColor: 'transparent',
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