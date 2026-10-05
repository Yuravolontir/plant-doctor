import { StyleSheet, View } from 'react-native';
import { Image } from 'expo-image';
import { Icon, useTheme } from 'react-native-paper';

// A plant photo with a soft leaf placeholder while it loads or when missing.
export default function PlantPhoto({ uri, style, iconSize = 36 }) {
  const { palette } = useTheme();

  return (
    <View style={[styles.frame, { backgroundColor: palette.mossSoft }, style]}>
      <View style={styles.placeholder}>
        <Icon source="sprout" size={iconSize} color={palette.moss} />
      </View>
      {uri ? (
        <Image
          source={{ uri }}
          style={StyleSheet.absoluteFill}
          contentFit="cover"
          transition={250}
        />
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  frame: { overflow: 'hidden' },
  placeholder: { ...StyleSheet.absoluteFillObject, alignItems: 'center', justifyContent: 'center' },
});
