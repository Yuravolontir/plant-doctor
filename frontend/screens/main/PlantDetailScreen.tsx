import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
  Image,
  Alert,
  RefreshControl,
  Share,
} from 'react-native';
import { useTheme } from '@/contexts/ThemeContext';
import { Typography, Spacing } from '@/constants/colors';
import { plantsApi, wateringApi, getErrorMessage } from '@/services/api';
import { scheduleWateringReminder } from '@/services/notificationService';
import { WateringChart } from '@/components/WateringChart';
import { PlantDetailDto, WateringLogDto } from '@/types/api';

export default function PlantDetailScreen({ route, navigation }: any) {
  const { colors } = useTheme();
  const plantId = route?.params?.plantId;

  const [plant, setPlant] = useState<PlantDetailDto | null>(null);
  const [wateringLogs, setWateringLogs] = useState<WateringLogDto[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [watering, setWatering] = useState(false);

  const loadPlant = useCallback(async () => {
    if (!plantId) {
      setError('Plant ID is missing');
      setLoading(false);
      return;
    }

    try {
      setError(null);
      const [plantRes, logsRes] = await Promise.all([
        plantsApi.getById(plantId),
        wateringApi.getLogs(plantId),
      ]);
      setPlant(plantRes.data);
      setWateringLogs(logsRes.data);
      navigation.setOptions({ title: plantRes.data.Name });
    } catch (err) {
      console.error('Failed to load plant:', err);
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, [plantId, navigation]);

  useEffect(() => {
    loadPlant();
  }, [loadPlant]);

  const onRefresh = async () => {
    setRefreshing(true);
    await loadPlant();
    setRefreshing(false);
  };

  const handleMarkAsWatered = async () => {
    setWatering(true);
    try {
      await wateringApi.logWatering(plantId);
      // Reload to update next watering date
      await loadPlant();

      // Schedule the next watering reminder locally
      if (plant?.NextWateringDate) {
        await scheduleWateringReminder({
          plantId: plant.Id,
          plantName: plant.Name,
          wateringDate: new Date(plant.NextWateringDate!),
          species: plant.Species || undefined,
        });
      }

      Alert.alert('✓ Watered!', 'Your plant has been marked as watered.');
    } catch (err) {
      Alert.alert('Error', getErrorMessage(err));
    } finally {
      setWatering(false);
    }
  };

  const handleDelete = () => {
    Alert.alert(
      'Delete Plant',
      `Are you sure you want to delete ${plant?.Name}?`,
      [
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
      ]
    );
  };

  const handleShare = async () => {
    if (!plant) return;
    try {
      await Share.share({
        message: `Check out my ${plant.Species || plant.Name}! 🌱 Health: ${plant.HealthStatus}`,
      });
    } catch (err) {
      console.error('Share failed:', err);
    }
  };

  const getHealthColor = (status: string) => {
    if (status === 'Healthy') return colors.success;
    if (status === 'Warning') return colors.warning;
    if (status === 'Critical' || status === 'Sick') return colors.error;
    return colors.textSecondary;
  };

  const formatDate = (dateStr?: string) => {
    if (!dateStr) return 'Unknown';
    const date = new Date(dateStr);
    return date.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    });
  };

  if (loading) {
    return (
      <View style={[styles.container, { backgroundColor: colors.background }]}>
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={colors.primary} />
          <Text style={[styles.loadingText, { color: colors.textSecondary }]}>
            Loading plant details...
          </Text>
        </View>
      </View>
    );
  }

  if (error || !plant) {
    return (
      <View style={[styles.container, { backgroundColor: colors.background }]}>
        <View style={styles.errorContainer}>
          <Text style={styles.errorEmoji}>😕</Text>
          <Text style={[styles.errorTitle, { color: colors.text }]}>
            {error || 'Plant not found'}
          </Text>
          <TouchableOpacity
            style={[styles.retryButton, { backgroundColor: colors.primary }]}
            onPress={loadPlant}
          >
            <Text style={styles.retryButtonText}>Try Again</Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  }

  return (
    <ScrollView
      style={[styles.container, { backgroundColor: colors.background }]}
      refreshControl={
        <RefreshControl
          refreshing={refreshing}
          onRefresh={onRefresh}
          tintColor={colors.primary}
        />
      }
    >
      {/* Plant Photo */}
      <View style={styles.photoContainer}>
        {plant.PhotoUrl ? (
          <Image
            source={{ uri: plant.PhotoUrl }}
            style={styles.plantPhoto}
          />
        ) : (
          <View style={[styles.photoPlaceholder, { backgroundColor: colors.surface }]}>
            <Text style={styles.photoPlaceholderEmoji}>🌱</Text>
          </View>
        )}
      </View>

      {/* Name & Species */}
      <View style={[styles.section, { backgroundColor: colors.surface }]}>
        <Text style={[styles.plantName, { color: colors.text }]}>
          {plant.Name}
        </Text>
        {plant.Species && (
          <Text style={[styles.plantSpecies, { color: colors.textSecondary }]}>
            {plant.Species}
          </Text>
        )}

        {/* Health Badge */}
        <View style={styles.healthRow}>
          <View
            style={[
              styles.healthBadge,
              { backgroundColor: getHealthColor(plant.HealthStatus) },
            ]}
          >
            <Text style={styles.healthBadgeText}>
              {plant.HealthStatus === 'Healthy' ? '🌿 ' : '⚠ '}
              {plant.HealthStatus}
            </Text>
          </View>
        </View>
      </View>

      {/* Watering Section */}
      <View style={[styles.section, { backgroundColor: colors.surface }]}>
        <Text style={[styles.sectionTitle, { color: colors.text }]}>
          💧 Watering
        </Text>

        <View style={styles.infoRow}>
          <Text style={[styles.infoLabel, { color: colors.textSecondary }]}>
            Frequency
          </Text>
          <Text style={[styles.infoValue, { color: colors.text }]}>
            {plant.AIAnalysis?.Watering.Frequency || `Every ${plant.WateringFrequency} days`}
          </Text>
        </View>

        <View style={styles.infoRow}>
          <Text style={[styles.infoLabel, { color: colors.textSecondary }]}>
            Last watered
          </Text>
          <Text style={[styles.infoValue, { color: colors.text }]}>
            {formatDate(plant.LastWateredDate)}
          </Text>
        </View>

        <View style={styles.infoRow}>
          <Text style={[styles.infoLabel, { color: colors.textSecondary }]}>
            Next watering
          </Text>
          <Text style={[styles.infoValue, { color: colors.primary }]}>
            {formatDate(plant.NextWateringDate)}
          </Text>
        </View>

        {plant.AIAnalysis?.Watering.Instructions && (
          <Text style={[styles.tipText, { color: colors.textSecondary }]}>
            💡 {plant.AIAnalysis.Watering.Instructions}
          </Text>
        )}

        <TouchableOpacity
          style={[styles.waterButton, { backgroundColor: colors.primary }]}
          onPress={handleMarkAsWatered}
          disabled={watering}
        >
          {watering ? (
            <ActivityIndicator color="#fff" />
          ) : (
            <Text style={styles.waterButtonText}>💧 Mark as Watered</Text>
          )}
        </TouchableOpacity>
      </View>

      {/* Care Tips Section */}
      <View style={[styles.section, { backgroundColor: colors.surface }]}>
        <Text style={[styles.sectionTitle, { color: colors.text }]}>
          ☀️ Care Tips
        </Text>

        {plant.LightRequirement && (
          <View style={styles.infoRow}>
            <Text style={[styles.infoLabel, { color: colors.textSecondary }]}>
              💡 Light
            </Text>
            <Text style={[styles.infoValue, { color: colors.text }]}>
              {plant.LightRequirement}
            </Text>
          </View>
        )}

        {plant.HumidityRequirement && (
          <View style={styles.infoRow}>
            <Text style={[styles.infoLabel, { color: colors.textSecondary }]}>
              💦 Humidity
            </Text>
            <Text style={[styles.infoValue, { color: colors.text }]}>
              {plant.HumidityRequirement}
            </Text>
          </View>
        )}

        {plant.TemperatureRequirement && (
          <View style={styles.infoRow}>
            <Text style={[styles.infoLabel, { color: colors.textSecondary }]}>
              🌡️ Temperature
            </Text>
            <Text style={[styles.infoValue, { color: colors.text }]}>
              {plant.TemperatureRequirement}
            </Text>
          </View>
        )}

        {plant.AIAnalysis?.Care.Tips && plant.AIAnalysis.Care.Tips.length > 0 && (
          <View style={styles.tipsList}>
            {plant.AIAnalysis.Care.Tips.map((tip, index) => (
              <Text
                key={index}
                style={[styles.tipText, { color: colors.textSecondary }]}
              >
                • {tip}
              </Text>
            ))}
          </View>
        )}
      </View>

      {/* Watering History Chart */}
      <View style={[styles.section, { backgroundColor: colors.surface }]}>
        <Text style={[styles.sectionTitle, { color: colors.text }]}>
          📊 Watering History
        </Text>
        <WateringChart logs={wateringLogs} wateringFrequency={plant.WateringFrequency} />
      </View>

      {/* Action Buttons */}
      <View style={styles.actionsRow}>
        <TouchableOpacity
          style={[styles.actionButton, styles.deleteButton, { borderColor: colors.error }]}
          onPress={handleDelete}
        >
          <Text style={[styles.actionButtonText, { color: colors.error }]}>
            Delete Plant
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.actionButton, { backgroundColor: colors.surface, borderColor: colors.border }]}
          onPress={handleShare}
        >
          <Text style={[styles.actionButtonText, { color: colors.text }]}>
            Share
          </Text>
        </TouchableOpacity>
      </View>

      <View style={{ height: Spacing.xxl }} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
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
  errorContainer: {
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
  photoContainer: {
    width: '100%',
    height: 300,
    backgroundColor: '#000',
  },
  plantPhoto: {
    width: '100%',
    height: '100%',
  },
  photoPlaceholder: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  photoPlaceholderEmoji: {
    fontSize: 80,
  },
  section: {
    marginHorizontal: Spacing.lg,
    marginVertical: Spacing.sm,
    borderRadius: 12,
    padding: Spacing.lg,
  },
  plantName: {
    ...Typography.headlineMedium,
    marginBottom: Spacing.xs,
  },
  plantSpecies: {
    ...Typography.bodyLarge,
    fontStyle: 'italic',
    marginBottom: Spacing.md,
  },
  healthRow: {
    flexDirection: 'row',
    marginTop: Spacing.xs,
  },
  healthBadge: {
    borderRadius: 16,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.xs,
  },
  healthBadgeText: {
    ...Typography.labelLarge,
    color: '#fff',
    fontWeight: 'bold',
  },
  sectionTitle: {
    ...Typography.titleLarge,
    marginBottom: Spacing.md,
  },
  infoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: Spacing.sm,
  },
  infoLabel: {
    ...Typography.bodyLarge,
  },
  infoValue: {
    ...Typography.bodyLarge,
    fontWeight: '600',
    flex: 1,
    textAlign: 'right',
  },
  tipText: {
    ...Typography.bodyMedium,
    marginTop: Spacing.sm,
    lineHeight: 20,
  },
  tipsList: {
    marginTop: Spacing.sm,
  },
  waterButton: {
    borderRadius: 8,
    padding: Spacing.md,
    alignItems: 'center',
    marginTop: Spacing.lg,
  },
  waterButtonText: {
    ...Typography.titleMedium,
    color: '#fff',
    fontWeight: 'bold',
  },
  actionsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: Spacing.lg,
    marginTop: Spacing.md,
    gap: Spacing.md,
  },
  actionButton: {
    flex: 1,
    borderRadius: 8,
    padding: Spacing.md,
    alignItems: 'center',
    borderWidth: 1,
  },
  actionButtonText: {
    ...Typography.labelLarge,
    fontWeight: '600',
  },
});
