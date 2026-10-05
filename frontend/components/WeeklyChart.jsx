import { StyleSheet, View } from 'react-native';
import { Text, useTheme } from 'react-native-paper';
import { formatShortDate } from '@/utils/plantHelpers';

// Bar chart of waterings per week. Built from plain Views, no chart library.
export default function WeeklyChart({ weeks }) {
  const { palette } = useTheme();
  const max = Math.max(1, ...weeks.map((week) => week.Count));

  return (
    <View>
      <View style={styles.bars}>
        {weeks.map((week, index) => {
          const isCurrent = index === weeks.length - 1;
          return (
            <View key={week.WeekStart} style={styles.column}>
              <Text variant="labelSmall" style={{ color: palette.inkSoft }}>
                {week.Count > 0 ? week.Count : ''}
              </Text>
              <View
                style={[
                  styles.bar,
                  {
                    height: week.Count === 0 ? 4 : 8 + (week.Count / max) * 92,
                    backgroundColor: week.Count === 0
                      ? palette.line
                      : isCurrent ? palette.rain : palette.moss,
                  },
                ]}
              />
            </View>
          );
        })}
      </View>
      <View style={styles.axis}>
        <Text variant="labelSmall" style={{ color: palette.inkSoft }}>
          {formatShortDate(weeks[0].WeekStart)}
        </Text>
        <Text variant="labelSmall" style={{ color: palette.inkSoft }}>
          This week
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  bars: { flexDirection: 'row', alignItems: 'flex-end', height: 124, gap: 8 },
  column: { flex: 1, alignItems: 'center', justifyContent: 'flex-end', gap: 4 },
  bar: { width: '100%', borderRadius: 6 },
  axis: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 8 },
});
