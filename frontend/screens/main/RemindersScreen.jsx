import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  FlatList,
  Modal,
  ActivityIndicator,
  Image,
  Alert,
  RefreshControl,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTheme } from '@/contexts/ThemeContext';
import { Typography, Spacing } from '@/constants/colors';
import { notificationsApi, plantsApi, getErrorMessage } from '@/services/api';

import { getScheduledNotifications } from '@/services/notificationService';
import { formatRelativeDate, screenTopPadding } from '@/utils/plantHelpers';

export default function RemindersScreen({ navigation }) {
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();
  const [notifications, setNotifications] = useState([]);
  const [localCount, setLocalCount] = useState(0);
  const [plants, setPlants] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState(null);
  const [showAddModal, setShowAddModal] = useState(false);
  const [selectedPlant, setSelectedPlant] = useState(null);

  const loadData = async () => {
    try {
      setError(null);
      const [notifRes, plantsRes, local] = await Promise.all([
        notificationsApi.getAll(),
        plantsApi.getAll(),
        getScheduledNotifications(),
      ]);
      setNotifications(notifRes.data);
      setPlants(plantsRes.data);
      setLocalCount(local.length);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const onRefresh = async () => {
    setRefreshing(true);
    await loadData();
    setRefreshing(false);
  };

  const handleDelete = (notification) => {
    Alert.alert(
      'Delete Reminder',
      `Delete the "${notification.Type}" reminder for ${notification.PlantName}?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            try {
              await notificationsApi.delete(notification.Id);
              setNotifications((prev) =>
                prev.filter((n) => n.Id !== notification.Id)
              );
            } catch (err) {
              Alert.alert('Error', getErrorMessage(err));
            }
          },
        },
      ]
    );
  };

  const handleAddReminder = async () => {
    if (!selectedPlant) {
      Alert.alert('Error', 'Please select a plant');
      return;
    }

    // Schedule for the plant's next watering date + 9 AM
    const wateringDate = selectedPlant.NextWateringDate
      ? new Date(selectedPlant.NextWateringDate)
      : new Date(Date.now() + 7 * 86400000);
    wateringDate.setHours(9, 0, 0, 0);

    try {
      await notificationsApi.create(
        selectedPlant.Id,
        'Watering',
        wateringDate.toISOString()
      );
      setShowAddModal(false);
      setSelectedPlant(null);
      await loadData();
      Alert.alert(
        '✓ Reminder Set',
        `Will remind you to water ${selectedPlant.Name}.`
      );
    } catch (err) {
      Alert.alert('Error', getErrorMessage(err));
    }
  };

  // Pending reminders first, each group by date. Sorting a copy — .sort()
  // reorders the array in place, and `notifications` comes from useState.
  const sortedNotifications = [...notifications].sort((a, b) => {
    if (a.IsSent !== b.IsSent) return a.IsSent ? 1 : -1;
    return new Date(a.ScheduledDate) - new Date(b.ScheduledDate);
  });

  const renderReminder = ({ item }) => (
    <View style={[styles.reminderCard, { backgroundColor: colors.surface }]}>
      {item.PlantPhotoUrl ? (
        <Image
          source={{ uri: item.PlantPhotoUrl }}
          style={styles.reminderThumb}
        />
      ) : (
        <View
          style={[
            styles.reminderThumbPlaceholder,
            { backgroundColor: colors.border },
          ]}
        >
          <Text style={styles.reminderThumbEmoji}>🌱</Text>
        </View>
      )}

      <View style={styles.reminderInfo}>
        <View style={styles.reminderTypeRow}>
          <Text style={[styles.reminderType, { color: colors.primary }]}>
            {item.Type === 'Watering' ? '💧 Watering' : '🩺 Health Check'}
          </Text>
          {item.IsSent && (
            <View
              style={[styles.sentBadge, { backgroundColor: colors.success }]}
            >
              <Text style={styles.sentBadgeText}>Sent</Text>
            </View>
          )}
        </View>
        <Text
          style={[styles.reminderPlantName, { color: colors.text }]}
          numberOfLines={1}
        >
          {item.PlantName || 'Unknown Plant'}
        </Text>
        <Text style={[styles.reminderDate, { color: colors.textSecondary }]}>
          {formatRelativeDate(item.ScheduledDate)}
        </Text>
      </View>

      {!item.IsSent && (
        <TouchableOpacity
          style={[styles.deleteButton, { borderColor: colors.error }]}
          onPress={() => handleDelete(item)}
        >
          <Text style={[styles.deleteButtonText, { color: colors.error }]}>
            Delete
          </Text>
        </TouchableOpacity>
      )}
    </View>
  );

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
        <Text style={[styles.title, { color: colors.text }]}>Reminders</Text>
        <TouchableOpacity
          style={[styles.addButton, { backgroundColor: colors.primary }]}
          onPress={() => setShowAddModal(true)}
        >
          <Text style={styles.addButtonText}>+ Add</Text>
        </TouchableOpacity>
      </View>

      {loading ? (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={colors.primary} />
          <Text style={[styles.loadingText, { color: colors.textSecondary }]}>
            Loading reminders...
          </Text>
        </View>
      ) : (
        <>
          {/* Stats bar */}
          <View style={[styles.statsBar, { backgroundColor: colors.surface }]}>
            <View style={styles.statItem}>
              <Text style={[styles.statValue, { color: colors.text }]}>
                {notifications.filter((n) => !n.IsSent).length}
              </Text>
              <Text style={[styles.statLabel, { color: colors.textSecondary }]}>
                Active
              </Text>
            </View>
            <View style={styles.statDivider} />
            <View style={styles.statItem}>
              <Text style={[styles.statValue, { color: colors.text }]}>
                {localCount}
              </Text>
              <Text style={[styles.statLabel, { color: colors.textSecondary }]}>
                On Device
              </Text>
            </View>
            <View style={styles.statDivider} />
            <View style={styles.statItem}>
              <Text style={[styles.statValue, { color: colors.text }]}>
                {notifications.filter((n) => n.IsSent).length}
              </Text>
              <Text style={[styles.statLabel, { color: colors.textSecondary }]}>
                Sent
              </Text>
            </View>
          </View>

          {error && (
            <View
              style={[
                styles.errorBox,
                { backgroundColor: `${colors.error}15` },
              ]}
            >
              <Text style={[styles.errorText, { color: colors.error }]}>
                {error}
              </Text>
              <TouchableOpacity onPress={loadData}>
                <Text style={[styles.retryText, { color: colors.primary }]}>
                  Retry
                </Text>
              </TouchableOpacity>
            </View>
          )}

          <FlatList
            data={sortedNotifications}
            renderItem={renderReminder}
            keyExtractor={(item) => item.Id.toString()}
            contentContainerStyle={
              notifications.length === 0 ? styles.emptyList : styles.listContent
            }
            ListEmptyComponent={
              <View style={styles.emptyState}>
                <Text style={styles.emptyEmoji}>🔔</Text>
                <Text style={[styles.emptyTitle, { color: colors.text }]}>
                  No reminders yet
                </Text>
                <Text
                  style={[
                    styles.emptySubtitle,
                    { color: colors.textSecondary },
                  ]}
                >
                  Add a reminder to get notified when your plants need water.
                </Text>
              </View>
            }
            refreshControl={
              <RefreshControl
                refreshing={refreshing}
                onRefresh={onRefresh}
                tintColor={colors.primary}
              />
            }
          />
        </>
      )}

      {/* Add Reminder Modal */}
      <Modal
        visible={showAddModal}
        animationType="slide"
        transparent={true}
        onRequestClose={() => setShowAddModal(false)}
      >
        <View style={styles.modalOverlay}>
          <View
            style={[styles.modalContent, { backgroundColor: colors.surface }]}
          >
            <Text style={[styles.modalTitle, { color: colors.text }]}>
              New Reminder
            </Text>
            <Text
              style={[styles.modalSubtitle, { color: colors.textSecondary }]}
            >
              Select a plant to set a watering reminder
            </Text>

            <FlatList
              data={plants}
              keyExtractor={(item) => item.Id.toString()}
              renderItem={({ item }) => (
                <TouchableOpacity
                  style={[
                    styles.plantOption,
                    {
                      backgroundColor:
                        selectedPlant?.Id === item.Id
                          ? `${colors.primary}20`
                          : colors.background,
                      borderColor:
                        selectedPlant?.Id === item.Id
                          ? colors.primary
                          : colors.border,
                    },
                  ]}
                  onPress={() => setSelectedPlant(item)}
                >
                  {item.PhotoUrl ? (
                    <Image
                      source={{ uri: item.PhotoUrl }}
                      style={styles.plantOptionThumb}
                    />
                  ) : (
                    <View
                      style={[
                        styles.plantOptionThumb,
                        { backgroundColor: colors.border },
                      ]}
                    />
                  )}
                  <View style={{ flex: 1 }}>
                    <Text
                      style={[styles.plantOptionName, { color: colors.text }]}
                      numberOfLines={1}
                    >
                      {item.Name}
                    </Text>
                    {item.Species && (
                      <Text
                        style={[
                          styles.plantOptionSpecies,
                          { color: colors.textSecondary },
                        ]}
                        numberOfLines={1}
                      >
                        {item.Species}
                      </Text>
                    )}
                  </View>
                  {selectedPlant?.Id === item.Id && (
                    <Text style={{ color: colors.primary, fontSize: 20 }}>
                      ✓
                    </Text>
                  )}
                </TouchableOpacity>
              )}
              style={styles.plantOptionsList}
            />

            <View style={styles.modalButtons}>
              <TouchableOpacity
                style={[
                  styles.modalButton,
                  styles.cancelButton,
                  { borderColor: colors.border },
                ]}
                onPress={() => {
                  setShowAddModal(false);
                  setSelectedPlant(null);
                }}
              >
                <Text style={[styles.modalButtonText, { color: colors.text }]}>
                  Cancel
                </Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[
                  styles.modalButton,
                  { backgroundColor: colors.primary },
                ]}
                onPress={handleAddReminder}
              >
                <Text style={styles.modalButtonTextWhite}>Set Reminder</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.md,
  },
  title: { ...Typography.headlineMedium },
  addButton: {
    borderRadius: 20,
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.sm,
  },
  addButtonText: {
    ...Typography.labelLarge,
    color: '#fff',
    fontWeight: 'bold',
  },
  loadingContainer: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  loadingText: { ...Typography.bodyLarge, marginTop: Spacing.md },
  statsBar: {
    flexDirection: 'row',
    marginHorizontal: Spacing.lg,
    marginBottom: Spacing.md,
    borderRadius: 12,
    paddingVertical: Spacing.md,
  },
  statItem: { flex: 1, alignItems: 'center' },
  statValue: { ...Typography.headlineMedium, fontWeight: 'bold' },
  statLabel: { ...Typography.bodyMedium },
  statDivider: {
    width: 1,
    backgroundColor: '#ccc',
    marginVertical: Spacing.xs,
  },
  errorBox: {
    marginHorizontal: Spacing.lg,
    borderRadius: 8,
    padding: Spacing.md,
    marginBottom: Spacing.md,
  },
  errorText: {
    ...Typography.bodyMedium,
    textAlign: 'center',
    marginBottom: Spacing.xs,
  },
  retryText: {
    ...Typography.labelLarge,
    textAlign: 'center',
    fontWeight: 'bold',
  },
  emptyList: { flex: 1 },
  listContent: { paddingHorizontal: Spacing.lg },
  reminderCard: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 12,
    padding: Spacing.md,
    marginBottom: Spacing.sm,
  },
  reminderThumb: {
    width: 48,
    height: 48,
    borderRadius: 8,
    marginRight: Spacing.md,
  },
  reminderThumbPlaceholder: {
    width: 48,
    height: 48,
    borderRadius: 8,
    marginRight: Spacing.md,
    justifyContent: 'center',
    alignItems: 'center',
  },
  reminderThumbEmoji: { fontSize: 24 },
  reminderInfo: { flex: 1 },
  reminderTypeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    marginBottom: 2,
  },
  reminderType: { ...Typography.labelLarge, fontWeight: '600' },
  sentBadge: {
    borderRadius: 8,
    paddingHorizontal: Spacing.sm,
    paddingVertical: 2,
  },
  sentBadgeText: { ...Typography.bodyMedium, color: '#fff', fontSize: 11 },
  reminderPlantName: { ...Typography.titleMedium, marginBottom: 2 },
  reminderDate: { ...Typography.bodyMedium },
  deleteButton: {
    borderRadius: 8,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.xs,
    borderWidth: 1,
  },
  deleteButtonText: { ...Typography.labelLarge, fontWeight: '600' },
  emptyState: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: Spacing.xl,
  },
  emptyEmoji: { fontSize: 64, marginBottom: Spacing.md },
  emptyTitle: { ...Typography.headlineMedium, marginBottom: Spacing.sm },
  emptySubtitle: { ...Typography.bodyLarge, textAlign: 'center' },
  // Modal
  modalOverlay: {
    flex: 1,
    justifyContent: 'flex-end',
    backgroundColor: 'rgba(0,0,0,0.5)',
  },
  modalContent: {
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    padding: Spacing.xl,
    maxHeight: '80%',
  },
  modalTitle: { ...Typography.headlineMedium, marginBottom: Spacing.xs },
  modalSubtitle: { ...Typography.bodyLarge, marginBottom: Spacing.lg },
  plantOptionsList: { maxHeight: 300, marginBottom: Spacing.lg },
  plantOption: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 8,
    padding: Spacing.sm,
    marginBottom: Spacing.xs,
    borderWidth: 1,
  },
  plantOptionThumb: {
    width: 40,
    height: 40,
    borderRadius: 8,
    marginRight: Spacing.md,
  },
  plantOptionName: { ...Typography.titleMedium },
  plantOptionSpecies: { ...Typography.bodyMedium },
  modalButtons: { flexDirection: 'row', gap: Spacing.md },
  modalButton: {
    flex: 1,
    borderRadius: 8,
    padding: Spacing.md,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: 'transparent',
  },
  modalButtonText: { ...Typography.titleMedium, fontWeight: '600' },
  modalButtonTextWhite: {
    ...Typography.titleMedium,
    fontWeight: 'bold',
    color: '#fff',
  },
  cancelButton: {},
});
