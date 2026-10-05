import { StyleSheet, View } from 'react-native';
import { Text, useTheme } from 'react-native-paper';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

// Large serif title used at the top of every tab screen.
export default function ScreenHeader({ overline, title, right }) {
  const insets = useSafeAreaInsets();
  const { palette } = useTheme();

  return (
    <View style={[styles.header, { paddingTop: insets.top + 12 }]}>
      <View style={styles.text}>
        {overline ? (
          <Text variant="bodyMedium" style={{ color: palette.inkSoft }}>
            {overline}
          </Text>
        ) : null}
        <Text variant="headlineLarge">{title}</Text>
      </View>
      {right}
    </View>
  );
}

const styles = StyleSheet.create({
  header: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingBottom: 12,
    gap: 12,
  },
  text: { flex: 1, gap: 2 },
});
