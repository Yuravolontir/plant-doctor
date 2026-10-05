import { useEffect, useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { ActivityIndicator, Button, Icon, Text, useTheme } from 'react-native-paper';
import { healthApi, getErrorMessage } from '@/services/api';
import { choosePhoto } from '@/services/imageHelper';
import PlantPhoto from '@/components/PlantPhoto';
import BusyOverlay from '@/components/BusyOverlay';
import StatusPill from '@/components/StatusPill';
import Meter from '@/components/Meter';
import { fonts } from '@/theme/theme';
import { formatDate, percent } from '@/utils/plantHelpers';

const BUSY_MESSAGES = ['Uploading your photo', 'Looking for diseases and pests', 'Preparing advice'];

function TreatmentList({ title, items }) {
  const { palette } = useTheme();
  if (!items?.length) return null;

  return (
    <View style={styles.treatment}>
      <Text variant="labelLarge">{title}</Text>
      {items.map((item) => (
        <View key={item} style={styles.bullet}>
          <Text style={{ color: palette.moss }}>•</Text>
          <Text variant="bodyMedium" style={[styles.flex, { color: palette.inkSoft }]}>
            {item}
          </Text>
        </View>
      ))}
    </View>
  );
}

// One possible problem. Tap to show the description and treatment.
function IssueRow({ issue }) {
  const { palette } = useTheme();
  const [open, setOpen] = useState(false);

  return (
    <View style={[styles.issue, { borderColor: palette.line, backgroundColor: palette.sheet }]}>
      <Pressable
        onPress={() => setOpen(!open)}
        style={styles.issueHeader}
        accessibilityRole="button"
        accessibilityState={{ expanded: open }}
      >
        <View style={styles.flex}>
          <Text variant="titleSmall" style={styles.capitalize}>
            {issue.Name}
          </Text>
          <Text variant="bodySmall" style={{ color: palette.inkSoft }}>
            {percent(issue.Probability)} likely
          </Text>
        </View>
        <Icon source={open ? 'chevron-up' : 'chevron-down'} size={22} color={palette.inkSoft} />
      </Pressable>
      <Meter progress={issue.Probability} color={palette.ochre} trackColor={palette.ochreSoft} height={4} />
      {open ? (
        <View style={styles.issueBody}>
          {issue.Description ? (
            <Text variant="bodyMedium" style={[styles.body, { color: palette.inkSoft }]}>
              {issue.Description}
            </Text>
          ) : null}
          <TreatmentList title="Prevention" items={issue.Prevention} />
          <TreatmentList title="Natural treatment" items={issue.Biological} />
          <TreatmentList title="Chemical treatment" items={issue.Chemical} />
        </View>
      ) : null}
    </View>
  );
}

export default function HealthSection({ plant, onChecked, onMessage }) {
  const { palette } = useTheme();
  const [checks, setChecks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [checking, setChecking] = useState(false);
  const [error, setError] = useState('');

  async function loadChecks() {
    setError('');
    try {
      const response = await healthApi.getAll(plant.Id);
      setChecks(response.data);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadChecks();
  }, [plant.Id]);

  async function runCheck() {
    let photo;
    try {
      photo = await choosePhoto('Photo for the health check');
    } catch (err) {
      setError(err.message);
      return;
    }
    if (!photo) return;

    setChecking(true);
    try {
      const response = await healthApi.check(plant.Id, photo.base64);
      setChecks((current) => [response.data, ...current]);
      onChecked();
      onMessage(response.data.IsHealthy ? 'Looks healthy.' : 'Some problems were found.');
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setChecking(false);
    }
  }

  if (loading) return <ActivityIndicator style={styles.loader} />;

  const latest = checks[0];
  const older = checks.slice(1);

  return (
    <View style={styles.container}>
      {latest ? (
        <View style={styles.summary}>
          <Text style={[styles.score, { color: latest.IsHealthy ? palette.moss : palette.ochre }]}>
            {percent(latest.HealthProbability)}
          </Text>
          <View style={styles.flex}>
            <StatusPill
              icon={latest.IsHealthy ? 'leaf' : 'alert-circle-outline'}
              label={latest.IsHealthy ? 'Healthy' : 'Needs attention'}
              tone={latest.IsHealthy ? 'moss' : 'ochre'}
            />
            <Text variant="bodySmall" style={[styles.summaryText, { color: palette.inkSoft }]}>
              Chance the plant is healthy, checked {formatDate(latest.CreatedAt)}
            </Text>
          </View>
        </View>
      ) : (
        <Text variant="bodyMedium" style={{ color: palette.inkSoft }}>
          No health check yet. Take a close photo of the leaves to look for diseases and pests.
        </Text>
      )}

      {latest?.Issues.length ? (
        <View style={styles.issues}>
          <Text variant="titleSmall">
            {latest.IsHealthy ? 'Minor things to watch' : 'Possible problems'}
          </Text>
          {latest.Issues.map((issue) => (
            <IssueRow key={issue.Name} issue={issue} />
          ))}
        </View>
      ) : null}

      {error ? <Text style={{ color: palette.danger }}>{error}</Text> : null}

      <Button mode="outlined" icon="stethoscope" onPress={runCheck} disabled={checking}>
        Run a new health check
      </Button>

      {older.length > 0 ? (
        <View style={styles.issues}>
          <Text variant="titleSmall">Earlier checks</Text>
          {older.map((check) => (
            <View key={check.Id} style={styles.pastRow}>
              <PlantPhoto uri={check.PhotoUrl} style={styles.pastPhoto} iconSize={18} />
              <View style={styles.flex}>
                <Text variant="bodyMedium">{formatDate(check.CreatedAt)}</Text>
                <Text variant="bodySmall" style={{ color: palette.inkSoft }}>
                  {check.IsHealthy ? 'Healthy' : 'Needs attention'}, {percent(check.HealthProbability)}
                </Text>
              </View>
            </View>
          ))}
        </View>
      ) : null}

      <BusyOverlay visible={checking} messages={BUSY_MESSAGES} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { gap: 18, paddingTop: 12 },
  loader: { marginTop: 24 },
  flex: { flex: 1 },
  summary: { flexDirection: 'row', alignItems: 'center', gap: 16 },
  score: { fontFamily: fonts.display, fontSize: 52, lineHeight: 60 },
  summaryText: { marginTop: 6 },
  issues: { gap: 10 },
  issue: { borderWidth: 1, borderRadius: 16, padding: 14, gap: 10 },
  issueHeader: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  issueBody: { gap: 12 },
  body: { lineHeight: 21 },
  capitalize: { textTransform: 'capitalize' },
  treatment: { gap: 4 },
  bullet: { flexDirection: 'row', gap: 8 },
  pastRow: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  pastPhoto: { width: 48, height: 48, borderRadius: 12 },
});
