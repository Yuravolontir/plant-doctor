import { useEffect, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { ActivityIndicator, Icon, Text, useTheme } from 'react-native-paper';
import { wateringApi, getErrorMessage } from '@/services/api';
import { daysUntil, formatDate } from '@/utils/plantHelpers';

function agoText(date) {
  const days = -daysUntil(date);
  if (days <= 0) return 'Today';
  if (days === 1) return 'Yesterday';
  return `${days} days ago`;
}

// Every watering logged for this plant, newest first.
export default function HistorySection({ plant, version }) {
  const { palette } = useTheme();
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    wateringApi
      .getHistory(plant.Id)
      .then((response) => setLogs(response.data))
      .catch((err) => setError(getErrorMessage(err)))
      .finally(() => setLoading(false));
  }, [plant.Id, version]);

  if (loading) return <ActivityIndicator style={styles.loader} />;
  if (error) return <Text style={{ color: palette.danger }}>{error}</Text>;

  // Average days between waterings, to compare with the schedule.
  let average = null;
  if (logs.length > 1) {
    const span = new Date(logs[0].WateredAt) - new Date(logs[logs.length - 1].WateredAt);
    average = Math.round(span / 86400000 / (logs.length - 1));
  }

  return (
    <View style={styles.container}>
      <View style={styles.stats}>
        <View style={[styles.stat, { backgroundColor: palette.rainSoft }]}>
          <Text variant="headlineMedium">{logs.length}</Text>
          <Text variant="bodySmall" style={{ color: palette.inkSoft }}>
            {logs.length === 1 ? 'watering' : 'waterings'} logged
          </Text>
        </View>
        <View style={[styles.stat, { backgroundColor: palette.mossSoft }]}>
          <Text variant="headlineMedium">{average === null ? '—' : `${average}d`}</Text>
          <Text variant="bodySmall" style={{ color: palette.inkSoft }}>
            average gap, plan is {plant.WateringFrequency}d
          </Text>
        </View>
      </View>

      {logs.length === 0 ? (
        <Text variant="bodyMedium" style={{ color: palette.inkSoft }}>
          Tap "I watered it" after each watering to build the history.
        </Text>
      ) : (
        logs.map((log) => (
          <View key={log.Id} style={[styles.row, { borderBottomColor: palette.line }]}>
            <Icon source="water" size={18} color={palette.rain} />
            <View style={styles.flex}>
              <Text variant="bodyLarge">{agoText(log.WateredAt)}</Text>
              {log.Notes ? (
                <Text variant="bodySmall" style={{ color: palette.inkSoft }}>
                  {log.Notes}
                </Text>
              ) : null}
            </View>
            <Text variant="bodySmall" style={{ color: palette.inkSoft }}>
              {formatDate(log.WateredAt)}
            </Text>
          </View>
        ))
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { gap: 12, paddingTop: 12 },
  loader: { marginTop: 24 },
  flex: { flex: 1 },
  stats: { flexDirection: 'row', gap: 12, marginBottom: 8 },
  stat: { flex: 1, borderRadius: 16, padding: 14, gap: 2 },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingVertical: 12,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
});
