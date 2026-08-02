import React from 'react';
import { View, Text, StyleSheet, Dimensions } from 'react-native';
import {
  LineChart,
  BarChart,
} from 'react-native-chart-kit';
import { useTheme } from '@/contexts/ThemeContext';
import { Typography, Spacing } from '@/constants/colors';
import { WateringLogDto } from '@/types/api';

const screenWidth = Dimensions.get('window').width;

interface WateringChartProps {
  logs: WateringLogDto[];
  wateringFrequency: number;
}

/**
 * Displays watering history as a chart.
 * Shows the gap (in days) between each watering over time.
 */
export function WateringChart({ logs, wateringFrequency }: WateringChartProps) {
  const { colors } = useTheme();

  if (!logs || logs.length === 0) {
    return (
      <View style={styles.emptyContainer}>
        <Text style={styles.emptyEmoji}>📊</Text>
        <Text style={[styles.emptyText, { color: colors.textSecondary }]}>
          No watering history yet.
        </Text>
        <Text style={[styles.emptySubtext, { color: colors.textSecondary }]}>
          Water your plant to start tracking!
        </Text>
      </View>
    );
  }

  // Sort logs oldest → newest
  const sorted = [...logs].sort(
    (a, b) => new Date(a.WateredAt).getTime() - new Date(b.WateredAt).getTime()
  );

  // Calculate days between waterings
  const intervals: number[] = [];
  const labels: string[] = [];

  for (let i = 0; i < sorted.length; i++) {
    if (i === 0) {
      intervals.push(wateringFrequency);
    } else {
      const prev = new Date(sorted[i - 1].WateredAt).getTime();
      const curr = new Date(sorted[i].WateredAt).getTime();
      intervals.push(Math.round((curr - prev) / 86400000));
    }

    const date = new Date(sorted[i].WateredAt);
    labels.push(
      date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
    );
  }

  // Limit to last 8 entries for readability
  const displayIntervals = intervals.slice(-8);
  const displayLabels = labels.slice(-8);

  // Calculate average interval
  const avgInterval = Math.round(
    displayIntervals.reduce((a, b) => a + b, 0) / displayIntervals.length
  );

  const chartConfig = {
    backgroundGradientFrom: colors.surface,
    backgroundGradientTo: colors.surface,
    color: (opacity = 1) => colors.primary + Math.round(opacity * 255).toString(16).padStart(2, '0'),
    labelColor: (opacity = 1) => colors.textSecondary,
    strokeWidth: 2,
    barPercentage: 0.6,
    useShadowColorFromDataset: false,
    propsForBackgroundLines: {
      stroke: colors.border,
      strokeDasharray: '',
    },
    propsForLabels: {
      fontSize: 10,
    },
  };

  const chartWidth = screenWidth - Spacing.lg * 2 - Spacing.lg * 2;

  return (
    <View style={styles.container}>
      {/* Summary stats */}
      <View style={styles.statsRow}>
        <View style={styles.statItem}>
          <Text style={[styles.statValue, { color: colors.text }]}>
            {sorted.length}
          </Text>
          <Text style={[styles.statLabel, { color: colors.textSecondary }]}>
            Times watered
          </Text>
        </View>
        <View style={styles.statDivider} />
        <View style={styles.statItem}>
          <Text style={[styles.statValue, { color: colors.text }]}>
            {avgInterval}d
          </Text>
          <Text style={[styles.statLabel, { color: colors.textSecondary }]}>
            Avg interval
          </Text>
        </View>
        <View style={styles.statDivider} />
        <View style={styles.statItem}>
          <Text
            style={[
              styles.statValue,
              {
                color:
                  avgInterval <= wateringFrequency ? colors.success : colors.warning,
              },
            ]}
          >
            {avgInterval <= wateringFrequency ? '👍' : '⏰'}
          </Text>
          <Text style={[styles.statLabel, { color: colors.textSecondary }]}>
            {avgInterval <= wateringFrequency ? 'On schedule' : 'Late waterer'}
          </Text>
        </View>
      </View>

      {/* Bar chart of intervals */}
      <Text style={[styles.chartTitle, { color: colors.text }]}>
        Days between waterings
      </Text>
      <BarChart
        data={{
          labels: displayLabels,
          datasets: [
            {
              data: displayIntervals,
            },
          ],
        }}
        width={chartWidth}
        height={180}
        yAxisLabel=""
        yAxisSuffix="d"
        chartConfig={chartConfig}
        fromZero
        showValuesOnTopOfBars
        withInnerLines={false}
        style={styles.chart}
      />

      {/* Reference line note */}
      <Text style={[styles.referenceText, { color: colors.textSecondary }]}>
        Ideal: every {wateringFrequency} days (dashed line shows target)
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  emptyContainer: {
    alignItems: 'center',
    paddingVertical: Spacing.xl,
  },
  emptyEmoji: {
    fontSize: 48,
    marginBottom: Spacing.sm,
  },
  emptyText: {
    ...Typography.bodyLarge,
  },
  emptySubtext: {
    ...Typography.bodyMedium,
    marginTop: Spacing.xs,
  },
  statsRow: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginBottom: Spacing.lg,
  },
  statItem: {
    alignItems: 'center',
  },
  statValue: {
    ...Typography.headlineMedium,
    fontWeight: 'bold',
  },
  statLabel: {
    ...Typography.bodyMedium,
    marginTop: Spacing.xs,
  },
  statDivider: {
    width: 1,
    backgroundColor: '#ccc',
  },
  chartTitle: {
    ...Typography.titleMedium,
    marginBottom: Spacing.sm,
  },
  chart: {
    borderRadius: 8,
  },
  referenceText: {
    ...Typography.bodyMedium,
    textAlign: 'center',
    marginTop: Spacing.sm,
  },
});
