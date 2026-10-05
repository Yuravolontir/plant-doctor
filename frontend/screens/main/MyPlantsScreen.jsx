import { useCallback, useState } from 'react';
import { Alert, FlatList, Pressable, RefreshControl, ScrollView, StyleSheet, View } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { ActivityIndicator, Button, FAB, Icon, Searchbar, Text, useTheme } from 'react-native-paper';
import ChoiceChip from '@/components/ChoiceChip';
import { plantsApi, getErrorMessage } from '@/services/api';
import { waterPlant } from '@/services/plantActions';
import { useAuth } from '@/contexts/AuthContext';
import ScreenHeader from '@/components/ScreenHeader';
import PlantPhoto from '@/components/PlantPhoto';
import EmptyState from '@/components/EmptyState';
import { fonts } from '@/theme/theme';
import {
  daysUntil,
  greeting,
  healthInfo,
  nameFromEmail,
  needsWater,
  wateringText,
} from '@/utils/plantHelpers';

export default function MyPlantsScreen({ navigation }) {
  const { user } = useAuth();
  const { palette } = useTheme();
  const [plants, setPlants] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');
  const [room, setRoom] = useState(null);
  const [wateringId, setWateringId] = useState(null);

  async function loadPlants() {
    setError('');
    try {
      const response = await plantsApi.getAll();
      setPlants(response.data);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }

  useFocusEffect(
    useCallback(() => {
      loadPlants();
    }, [])
  );

  async function quickWater(plant) {
    setWateringId(plant.Id);
    try {
      await waterPlant(plant.Id, 'Watered from the home screen');
      await loadPlants();
    } catch (err) {
      Alert.alert('Watering was not saved', getErrorMessage(err));
    } finally {
      setWateringId(null);
    }
  }

  const rooms = [...new Set(plants.map((plant) => plant.Room).filter(Boolean))];
  const thirsty = plants.filter(needsWater);
  const query = search.trim().toLowerCase();
  const visiblePlants = plants.filter((plant) => {
    if (room && plant.Room !== room) return false;
    if (!query) return true;
    return [plant.Name, plant.Species, plant.CommonName]
      .some((text) => text?.toLowerCase().includes(query));
  });

  function openPlant(plant) {
    navigation.navigate('PlantDetail', { plantId: plant.Id });
  }

  function renderPlant({ item }) {
    const health = healthInfo(item.HealthStatus);
    const days = daysUntil(item.NextWateringDate);
    const overdue = days !== null && days < 0;

    return (
      <Pressable
        onPress={() => openPlant(item)}
        style={({ pressed }) => [styles.card, pressed && styles.pressed]}
        accessibilityRole="button"
        accessibilityLabel={`${item.Name}, ${wateringText(item.NextWateringDate)}`}
      >
        <PlantPhoto uri={item.PhotoUrl} style={styles.cardPhoto} />
        <View style={[styles.healthDot, { backgroundColor: palette[health.tone] }]} />
        <View style={styles.cardLabel}>
          <Text variant="titleLarge" style={styles.cardName} numberOfLines={1}>
            {item.Name}
          </Text>
          <Text style={[styles.species, { color: palette.inkSoft }]} numberOfLines={1}>
            {item.Species || 'Unknown species'}
          </Text>
          <View style={styles.waterLine}>
            <Icon
              source="water"
              size={14}
              color={overdue ? palette.ochre : palette.rain}
            />
            <Text
              variant="labelMedium"
              style={{ color: overdue ? palette.ochre : palette.inkSoft }}
            >
              {wateringText(item.NextWateringDate)}
            </Text>
          </View>
        </View>
      </Pressable>
    );
  }

  const header = (
    <View>
      {thirsty.length > 0 ? (
        <View style={[styles.thirsty, { backgroundColor: palette.rainSoft }]}>
          <View style={styles.thirstyTitle}>
            <Icon source="watering-can-outline" size={20} color={palette.rain} />
            <Text variant="titleMedium">
              {thirsty.length === 1 ? '1 plant is thirsty' : `${thirsty.length} plants are thirsty`}
            </Text>
          </View>
          {thirsty.map((plant) => (
            <View key={plant.Id} style={styles.thirstyRow}>
              <Pressable style={styles.thirstyPlant} onPress={() => openPlant(plant)}>
                <PlantPhoto uri={plant.PhotoUrl} style={styles.thirstyPhoto} iconSize={18} />
                <View style={{ flex: 1 }}>
                  <Text variant="titleSmall" numberOfLines={1}>
                    {plant.Name}
                  </Text>
                  <Text variant="bodySmall" style={{ color: palette.inkSoft }}>
                    {wateringText(plant.NextWateringDate)}
                  </Text>
                </View>
              </Pressable>
              <Button
                mode="contained"
                compact
                icon="water"
                buttonColor={palette.rain}
                textColor={palette.sheet}
                loading={wateringId === plant.Id}
                disabled={wateringId !== null}
                onPress={() => quickWater(plant)}
              >
                Water
              </Button>
            </View>
          ))}
        </View>
      ) : null}

      {plants.length > 0 ? (
        <>
          <Searchbar
            placeholder="Search by name or species"
            value={search}
            onChangeText={setSearch}
            style={[styles.search, { backgroundColor: palette.sheet, borderColor: palette.line }]}
            inputStyle={styles.searchInput}
          />
          {rooms.length > 0 ? (
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.chips}>
              <ChoiceChip selected={room === null} onPress={() => setRoom(null)}>
                All rooms
              </ChoiceChip>
              {rooms.map((name) => (
                <ChoiceChip
                  key={name}
                  selected={room === name}
                  onPress={() => setRoom(room === name ? null : name)}
                >
                  {name}
                </ChoiceChip>
              ))}
            </ScrollView>
          ) : (
            <View style={styles.spacer} />
          )}
        </>
      ) : null}
    </View>
  );

  return (
    <View style={styles.container}>
      <ScreenHeader
        overline={`${greeting()}${user?.Email ? `, ${nameFromEmail(user.Email)}` : ''}`}
        title={plants.length === 1 ? 'Your plant' : plants.length > 1 ? `Your ${plants.length} plants` : 'Your plants'}
      />

      {loading ? (
        <ActivityIndicator style={styles.loader} size="large" />
      ) : error ? (
        <EmptyState
          icon="cloud-off-outline"
          title="Could not load your plants"
          text={error}
          actionLabel="Try again"
          onAction={loadPlants}
        />
      ) : (
        <FlatList
          data={visiblePlants}
          renderItem={renderPlant}
          keyExtractor={(item) => String(item.Id)}
          numColumns={2}
          columnWrapperStyle={styles.columns}
          contentContainerStyle={styles.list}
          ListHeaderComponent={header}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={() => {
                setRefreshing(true);
                loadPlants();
              }}
              tintColor={palette.moss}
            />
          }
          ListEmptyComponent={
            plants.length === 0 ? (
              <EmptyState
                title="Start your collection"
                text="Take a photo of a plant. We will identify it, check its health and plan its watering."
                actionLabel="Add your first plant"
                onAction={() => navigation.navigate('AddPlant')}
              />
            ) : (
              <EmptyState icon="magnify" title="No plants match" text="Try another name or room." />
            )
          }
        />
      )}

      {plants.length > 0 ? (
        <FAB
          icon="plus"
          label="Add plant"
          style={[styles.fab, { backgroundColor: palette.moss }]}
          color={palette.sheet}
          onPress={() => navigation.navigate('AddPlant')}
        />
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  loader: { marginTop: 80 },
  list: { paddingHorizontal: 16, paddingBottom: 110, flexGrow: 1 },
  columns: { gap: 14 },
  card: { flex: 1, maxWidth: '50%', marginBottom: 20 },
  pressed: { opacity: 0.85, transform: [{ scale: 0.98 }] },
  cardPhoto: { aspectRatio: 4 / 5, borderRadius: 18 },
  healthDot: {
    position: 'absolute',
    top: 10,
    right: 10,
    width: 12,
    height: 12,
    borderRadius: 6,
    borderWidth: 2,
    borderColor: '#FBFAF5',
  },
  cardLabel: { paddingTop: 10, paddingHorizontal: 2, gap: 2 },
  cardName: { fontFamily: fonts.display, fontSize: 19 },
  species: { fontFamily: fonts.displayItalic, fontSize: 14 },
  waterLine: { flexDirection: 'row', alignItems: 'center', gap: 4, marginTop: 4 },
  thirsty: { borderRadius: 20, padding: 16, gap: 12, marginBottom: 16 },
  thirstyTitle: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  thirstyRow: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  thirstyPlant: { flex: 1, flexDirection: 'row', alignItems: 'center', gap: 12 },
  thirstyPhoto: { width: 44, height: 44, borderRadius: 12 },
  search: { borderRadius: 14, borderWidth: 1, elevation: 0 },
  searchInput: { fontFamily: fonts.regular },
  chips: { gap: 8, paddingVertical: 12 },
  spacer: { height: 16 },
  fab: { position: 'absolute', right: 20, bottom: 20, borderRadius: 18 },
});
