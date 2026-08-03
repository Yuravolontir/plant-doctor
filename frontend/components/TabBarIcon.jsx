import React from 'react';
import { View, Text } from 'react-native';

const icons = {
  leaf: '🌿',
  calendar: '📅',
  notifications: '🔔',
  home: '🏠',
  settings: '⚙️',
  plus: '➕',
  profile: '👤',
};

export function TabBarIcon({ name, color, size }) {
  const emoji = icons[name] || '•';

  return (
    <View
      style={{
        width: size,
        height: size,
        alignItems: 'center',
        justifyContent: 'center',
      }}
    >
      <Text style={{ fontSize: size * 0.7 }}>{emoji}</Text>
    </View>
  );
}
