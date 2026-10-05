import { View } from 'react-native';

// A thin horizontal bar filled to `progress` (0-1).
export default function Meter({ progress, color, trackColor, height = 8 }) {
  const width = `${Math.round(Math.min(1, Math.max(0, progress)) * 100)}%`;

  return (
    <View style={{ height, borderRadius: height / 2, backgroundColor: trackColor, overflow: 'hidden' }}>
      <View style={{ width, height: '100%', borderRadius: height / 2, backgroundColor: color }} />
    </View>
  );
}
