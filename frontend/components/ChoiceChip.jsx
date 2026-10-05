import { Pressable, StyleSheet } from 'react-native';
import { Icon, Text, useTheme } from 'react-native-paper';

// A pill you can select. Selected pills are filled with the brand green.
export default function ChoiceChip({ selected, onPress, icon, children }) {
  const { palette } = useTheme();
  const color = selected ? palette.sheet : palette.ink;

  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityState={{ selected }}
      style={({ pressed }) => [
        styles.chip,
        {
          backgroundColor: selected ? palette.moss : palette.sheet,
          borderColor: selected ? palette.moss : palette.line,
          opacity: pressed ? 0.8 : 1,
        },
      ]}
    >
      {icon ? <Icon source={icon} size={16} color={color} /> : null}
      <Text variant="labelLarge" style={{ color }}>
        {children}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 999,
    borderWidth: 1,
  },
});
