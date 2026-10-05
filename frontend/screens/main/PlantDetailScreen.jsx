import { useCallback, useEffect, useState } from 'react';
import { Alert, ScrollView, StyleSheet, View } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import {
  ActivityIndicator,
  Button,
  IconButton,
  Menu,
  SegmentedButtons,
  Snackbar,
  Text,
  useTheme,
} from 'react-native-paper';
import { plantsApi, getErrorMessage } from '@/services/api';
import { waterPlant } from '@/services/plantActions';
import { cancelPlantReminders } from '@/services/notificationService';
import PlantPhoto from '@/components/PlantPhoto';
import StatusPill from '@/components/StatusPill';
import Meter from '@/components/Meter';
import EmptyState from '@/components/EmptyState';
import CareSection from '@/components/plant/CareSection';
import HealthSection from '@/components/plant/HealthSection';
import JournalSection from '@/components/plant/JournalSection';
import HistorySection from '@/components/plant/HistorySection';
import { fonts } from '@/theme/theme';
import {
  daysUntil,
  formatDate,
  healthInfo,
  percent,
  wateringProgress,
  wateringText,
} from '@/utils/plantHelpers';

const SECTIONS = [
  { value: 'care', label: 'Care' },
  { value: 'health', label: 'Health' },
  { value: 'journal', label: 'Journal' },
  { value: 'history', label: 'History' },
];

export default function PlantDetailScreen({ route, navigation }) {
  const { plantId, isNew } = route.params;
  const { palette } = useTheme();
  const insets = useSafeAreaInsets();
  const [plant, setPlant] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [section, setSection] = useState('care');
  const [menuVisible, setMenuVisible] = useState(false);
  const [watering, setWatering] = useState(false);
  const [message, setMessage] = useState('');
  // After scrolling past the photo the floating buttons get a solid bar
  const [scrolled, setScrolled] = useState(false);
  // Bumped after watering so the History section reloads
  const [historyVersion, setHistoryVersion] = useState(0);

  async function loadPlant() {
    setError('');
    try {
      const response = await plantsApi.getById(plantId);
      setPlant(response.data);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }

  // Reload when coming back from the edit screen.
  useFocusEffect(
    useCallback(() => {
      loadPlant();
    }, [plantId])
  );

  useEffect(() => {
    if (isNew && plant) {
      setMessage(
        plant.Species === 'Unknown plant'
          ? 'Added. The species could not be recognised this time.'
          : `Added. Identified as ${plant.Species}.`
      );
    }
    // Only once, when the new plant first loads.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isNew, plant?.Id]);

  async function handleWater() {
    setWatering(true);
    try {
      const updated = await waterPlant(plantId, 'Watered');
      setPlant(updated);
      setHistoryVersion((version) => version + 1);
      setMessage(`Watering saved. Next one ${wateringText(updated.NextWateringDate).replace('Water ', '')}.`);
    } catch (err) {
      Alert.alert('Watering was not saved', getErrorMessage(err));
    } finally {
      setWatering(false);
    }
  }

  function confirmDelete() {
    setMenuVisible(false);
    Alert.alert(`Delete ${plant.Name}?`, 'Its journal, health checks and history are deleted too.', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: async () => {
          try {
            await plantsApi.delete(plantId);
            cancelPlantReminders(plantId).catch(() => {});
            navigation.goBack();
          } catch (err) {
            Alert.alert('Plant was not deleted', getErrorMessage(err));
          }
        },
      },
    ]);
  }

  if (loading) return <ActivityIndicator style={styles.loader} size="large" />;
  if (error || !plant) {
    return (
      <View style={[styles.flex, { paddingTop: insets.top + 40 }]}>
        <EmptyState
          icon="cloud-off-outline"
          title="Could not open this plant"
          text={error}
          actionLabel="Try again"
          onAction={loadPlant}
        />
      </View>
    );
  }

  const health = healthInfo(plant.HealthStatus);
  const days = daysUntil(plant.NextWateringDate);
  const overdue = days !== null && days < 0;

  return (
    <View style={styles.flex}>
      <ScrollView
        contentContainerStyle={{ paddingBottom: insets.bottom + 40 }}
        scrollEventThrottle={32}
        onScroll={(event) => setScrolled(event.nativeEvent.contentOffset.y > 320)}
      >
        <PlantPhoto uri={plant.PhotoUrl} style={styles.hero} iconSize={64} />

        <View style={[styles.sheet, { backgroundColor: palette.paper }]}>
          {/* The specimen label */}
          <View style={styles.pills}>
            <StatusPill icon={health.icon} label={health.label} tone={health.tone} />
            {plant.Room ? <StatusPill icon="home-outline" label={plant.Room} tone="inkSoft" /> : null}
          </View>
          <Text variant="displaySmall" style={styles.name}>
            {plant.Name}
          </Text>
          <Text style={[styles.species, { color: palette.ink }]}>
            {plant.Species || 'Unknown species'}
          </Text>
          {plant.CommonName || plant.IdentificationConfidence ? (
            <Text variant="bodyMedium" style={{ color: palette.inkSoft }}>
              {[
                plant.CommonName,
                plant.IdentificationConfidence
                  ? `${percent(plant.IdentificationConfidence)} match`
                  : null,
              ]
                .filter(Boolean)
                .join(', ')}
            </Text>
          ) : null}

          {/* Watering */}
          <View style={[styles.water, { borderColor: palette.line, backgroundColor: palette.sheet }]}>
            <View style={styles.waterHeader}>
              <Text
                variant="titleLarge"
                style={[styles.waterTitle, { color: overdue ? palette.ochre : palette.ink }]}
              >
                {wateringText(plant.NextWateringDate)}
              </Text>
              <Text variant="bodySmall" style={{ color: palette.inkSoft }}>
                every {plant.WateringFrequency} days
              </Text>
            </View>
            <Meter
              progress={wateringProgress(plant)}
              color={overdue ? palette.ochre : palette.rain}
              trackColor={palette.rainSoft}
            />
            <Text variant="bodySmall" style={{ color: palette.inkSoft }}>
              {plant.LastWateredDate
                ? `Last watered ${formatDate(plant.LastWateredDate)}`
                : 'Not watered in the app yet'}
            </Text>
            <Button
              mode="contained"
              icon="water"
              buttonColor={palette.rain}
              textColor={palette.sheet}
              onPress={handleWater}
              loading={watering}
              disabled={watering}
              contentStyle={styles.waterButton}
            >
              I watered it
            </Button>
          </View>

          <SegmentedButtons
            value={section}
            onValueChange={setSection}
            buttons={SECTIONS}
            style={styles.segments}
            theme={{ colors: { secondaryContainer: palette.mossSoft, onSecondaryContainer: palette.ink } }}
          />

          {section === 'care' ? <CareSection plant={plant} /> : null}
          {section === 'health' ? (
            <HealthSection plant={plant} onChecked={loadPlant} onMessage={setMessage} />
          ) : null}
          {section === 'journal' ? (
            <JournalSection plant={plant} onChanged={loadPlant} onMessage={setMessage} />
          ) : null}
          {section === 'history' ? <HistorySection plant={plant} version={historyVersion} /> : null}
        </View>
      </ScrollView>

      {/* Floating buttons over the photo */}
      <View
        style={[
          styles.topBar,
          { paddingTop: insets.top + 6 },
          scrolled && { backgroundColor: palette.paper, borderBottomColor: palette.line, borderBottomWidth: 1 },
        ]}
      >
        <IconButton
          icon="arrow-left"
          mode="contained"
          containerColor={palette.sheet}
          iconColor={palette.ink}
          onPress={() => navigation.goBack()}
          accessibilityLabel="Back"
        />
        {scrolled ? (
          <Text variant="titleMedium" style={styles.barTitle} numberOfLines={1}>
            {plant.Name}
          </Text>
        ) : null}
        <Menu
          visible={menuVisible}
          onDismiss={() => setMenuVisible(false)}
          anchor={
            <IconButton
              icon="dots-horizontal"
              mode="contained"
              containerColor={palette.sheet}
              iconColor={palette.ink}
              onPress={() => setMenuVisible(true)}
              accessibilityLabel="More actions"
            />
          }
        >
          <Menu.Item
            leadingIcon="pencil-outline"
            title="Edit plant"
            onPress={() => {
              setMenuVisible(false);
              navigation.navigate('EditPlant', { plant });
            }}
          />
          <Menu.Item
            leadingIcon="delete-outline"
            title="Delete plant"
            titleStyle={{ color: palette.danger }}
            onPress={confirmDelete}
          />
        </Menu>
      </View>

      <Snackbar visible={!!message} onDismiss={() => setMessage('')} duration={3500}>
        {message}
      </Snackbar>
    </View>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  loader: { marginTop: 120 },
  hero: { height: 400 },
  sheet: {
    marginTop: -32,
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    paddingHorizontal: 20,
    paddingTop: 22,
    gap: 6,
  },
  pills: { flexDirection: 'row', gap: 8, marginBottom: 6 },
  name: { lineHeight: 46 },
  species: { fontFamily: fonts.displayItalic, fontSize: 20 },
  water: { borderWidth: 1, borderRadius: 20, padding: 16, gap: 10, marginTop: 18 },
  waterHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'baseline' },
  waterTitle: { fontFamily: fonts.display },
  waterButton: { paddingVertical: 4 },
  segments: { marginTop: 22, marginBottom: 6 },
  topBar: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    paddingHorizontal: 8,
    paddingBottom: 4,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  barTitle: { flex: 1, textAlign: 'center', fontFamily: fonts.display, fontSize: 18 },
});
