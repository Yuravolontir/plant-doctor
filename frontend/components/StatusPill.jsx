import { StyleSheet, View } from 'react-native';
import { Icon, Text, useTheme } from 'react-native-paper';

// A small rounded label. tone is a palette color: moss, rain, ochre, inkSoft, danger.
export default function StatusPill({ icon, label, tone = 'moss', style }) {
  const { palette } = useTheme();
  const color = palette[tone];
  const background = palette[`${tone}Soft`] ?? palette.line;

  return (
    <View style={[styles.pill, { backgroundColor: background }, style]}>
      {icon ? <Icon source={icon} size={14} color={color} /> : null}
      <Text variant="labelMedium" style={{ color }}>
        {label}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  pill: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    gap: 4,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 999,
  },
});
