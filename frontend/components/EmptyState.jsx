import { StyleSheet, View } from 'react-native';
import { Button, Icon, Text, useTheme } from 'react-native-paper';

// Shown when a list is empty or a request failed: says what to do next.
export default function EmptyState({ icon = 'sprout-outline', title, text, actionLabel, onAction }) {
  const { palette } = useTheme();

  return (
    <View style={styles.container}>
      <View style={[styles.badge, { backgroundColor: palette.mossSoft }]}>
        <Icon source={icon} size={32} color={palette.moss} />
      </View>
      <Text variant="titleMedium" style={styles.center}>
        {title}
      </Text>
      {text ? (
        <Text variant="bodyMedium" style={[styles.center, { color: palette.inkSoft }]}>
          {text}
        </Text>
      ) : null}
      {actionLabel ? (
        <Button mode="contained" onPress={onAction} style={styles.button}>
          {actionLabel}
        </Button>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { alignItems: 'center', paddingHorizontal: 32, paddingVertical: 48, gap: 8 },
  badge: {
    width: 72,
    height: 72,
    borderRadius: 36,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 8,
  },
  center: { textAlign: 'center' },
  button: { marginTop: 12 },
});
