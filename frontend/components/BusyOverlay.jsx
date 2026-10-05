import { useEffect, useState } from 'react';
import { Modal, StyleSheet, View } from 'react-native';
import { ActivityIndicator, Text, useTheme } from 'react-native-paper';

// Full-screen wait message for slow AI requests. With several messages
// it steps through them so the user sees what is happening.
export default function BusyOverlay({ visible, messages }) {
  const { palette } = useTheme();
  const [index, setIndex] = useState(0);

  useEffect(() => {
    if (!visible) {
      setIndex(0);
      return;
    }
    const timer = setInterval(
      () => setIndex((current) => Math.min(current + 1, messages.length - 1)),
      2500
    );
    return () => clearInterval(timer);
  }, [visible, messages.length]);

  return (
    <Modal visible={visible} transparent animationType="fade" statusBarTranslucent>
      <View style={styles.backdrop}>
        <View style={[styles.box, { backgroundColor: palette.sheet }]}>
          <ActivityIndicator size="large" color={palette.moss} />
          <Text variant="titleMedium" style={styles.text}>
            {messages[index]}
          </Text>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(10, 20, 14, 0.55)',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 32,
  },
  box: { borderRadius: 20, padding: 28, gap: 16, alignItems: 'center', minWidth: 240 },
  text: { textAlign: 'center' },
});
