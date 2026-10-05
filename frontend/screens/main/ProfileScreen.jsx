import { useCallback, useState } from 'react';
import { Alert, RefreshControl, ScrollView, StyleSheet, View } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { ActivityIndicator, Button, Icon, SegmentedButtons, Text, useTheme } from 'react-native-paper';
import { statsApi, getErrorMessage } from '@/services/api';
import { useAuth } from '@/contexts/AuthContext';
import { useAppTheme } from '@/contexts/ThemeContext';
import ScreenHeader from '@/components/ScreenHeader';
import WeeklyChart from '@/components/WeeklyChart';
import { APP_CONFIG } from '@/constants/config';
import { fonts } from '@/theme/theme';
import { formatDate, nameFromEmail } from '@/utils/plantHelpers';

function Stat({ icon, tone, value, label }) {
  const { palette } = useTheme();

  return (
    <View style={[styles.stat, { backgroundColor: palette.sheet, borderColor: palette.line }]}>
      <Icon source={icon} size={20} color={palette[tone]} />
      <Text style={[styles.statValue, { color: palette.ink }]}>{value}</Text>
      <Text variant="bodySmall" style={{ color: palette.inkSoft }}>
        {label}
      </Text>
    </View>
  );
}

export default function ProfileScreen() {
  const { palette } = useTheme();
  const { user, logout } = useAuth();
  const { mode, setMode } = useAppTheme();
  const [stats, setStats] = useState(null);
  const [error, setError] = useState('');
  const [refreshing, setRefreshing] = useState(false);

  async function loadStats() {
    setError('');
    try {
      const response = await statsApi.get();
      setStats(response.data);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setRefreshing(false);
    }
  }

  useFocusEffect(
    useCallback(() => {
      loadStats();
    }, [])
  );

  function confirmLogout() {
    Alert.alert('Log out?', 'Your plants stay saved in your account.', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Log out', style: 'destructive', onPress: logout },
    ]);
  }

  const name = nameFromEmail(user?.Email);

  return (
    <ScrollView
      contentContainerStyle={styles.content}
      refreshControl={
        <RefreshControl
          refreshing={refreshing}
          onRefresh={() => {
            setRefreshing(true);
            loadStats();
          }}
          tintColor={palette.moss}
        />
      }
    >
      <ScreenHeader overline="Profile" title={name || 'You'} />

      <View style={styles.body}>
        <View style={styles.identity}>
          <View style={[styles.avatar, { backgroundColor: palette.moss }]}>
            <Text style={[styles.avatarText, { color: palette.sheet }]}>{name.charAt(0) || '?'}</Text>
          </View>
          <View style={styles.flex}>
            <Text variant="bodyLarge">{user?.Email}</Text>
            {user?.CreatedAt ? (
              <Text variant="bodySmall" style={{ color: palette.inkSoft }}>
                Growing since {formatDate(user.CreatedAt)}
              </Text>
            ) : null}
          </View>
        </View>

        {error ? (
          <Text style={{ color: palette.danger }}>{error}</Text>
        ) : !stats ? (
          <ActivityIndicator style={styles.loader} />
        ) : (
          <>
            <View style={styles.grid}>
              <Stat icon="sprout" tone="moss" value={stats.PlantCount} label="plants" />
              <Stat icon="leaf" tone="moss" value={stats.HealthyCount} label="healthy" />
              <Stat icon="water" tone="rain" value={stats.TotalWaterings} label="waterings" />
              <Stat
                icon="fire"
                tone="ochre"
                value={stats.WeekStreak}
                label={stats.WeekStreak === 1 ? 'week in a row' : 'weeks in a row'}
              />
            </View>

            <View style={[styles.panel, { backgroundColor: palette.sheet, borderColor: palette.line }]}>
              <Text variant="titleMedium">Waterings per week</Text>
              <WeeklyChart weeks={stats.WeeklyWaterings} />
            </View>

            {stats.NeedsWaterCount > 0 ? (
              <View style={[styles.notice, { backgroundColor: palette.rainSoft }]}>
                <Icon source="watering-can-outline" size={20} color={palette.rain} />
                <Text variant="bodyMedium" style={styles.flex}>
                  {stats.NeedsWaterCount === 1
                    ? '1 plant needs water today.'
                    : `${stats.NeedsWaterCount} plants need water today.`}
                </Text>
              </View>
            ) : null}
          </>
        )}

        <View style={styles.block}>
          <Text variant="titleMedium">Appearance</Text>
          <SegmentedButtons
            value={mode}
            onValueChange={setMode}
            theme={{ colors: { secondaryContainer: palette.mossSoft, onSecondaryContainer: palette.ink } }}
            buttons={[
              { value: 'system', label: 'Auto', icon: 'theme-light-dark' },
              { value: 'light', label: 'Light', icon: 'white-balance-sunny' },
              { value: 'dark', label: 'Dark', icon: 'weather-night' },
            ]}
          />
        </View>

        <Button mode="outlined" icon="logout" onPress={confirmLogout} textColor={palette.danger}>
          Log out
        </Button>

        <Text variant="bodySmall" style={[styles.footer, { color: palette.inkSoft }]}>
          {APP_CONFIG.name} {APP_CONFIG.version}. Plant identification and health checks by Plant.id.
        </Text>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  content: { paddingBottom: 40 },
  body: { paddingHorizontal: 16, gap: 18 },
  flex: { flex: 1 },
  loader: { marginTop: 24 },
  identity: { flexDirection: 'row', alignItems: 'center', gap: 14 },
  avatar: { width: 56, height: 56, borderRadius: 28, alignItems: 'center', justifyContent: 'center' },
  avatarText: { fontFamily: fonts.display, fontSize: 26 },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 12 },
  stat: { width: '47%', flexGrow: 1, borderWidth: 1, borderRadius: 18, padding: 14, gap: 2 },
  statValue: { fontFamily: fonts.display, fontSize: 32, lineHeight: 40, marginTop: 6 },
  panel: { borderWidth: 1, borderRadius: 20, padding: 16, gap: 16 },
  notice: { flexDirection: 'row', alignItems: 'center', gap: 10, padding: 14, borderRadius: 16 },
  block: { gap: 10 },
  footer: { textAlign: 'center', marginTop: 8 },
});
