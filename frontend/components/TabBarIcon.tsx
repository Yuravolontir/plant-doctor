import React from 'react';
import { View, Text } from 'react-native';
import { useTheme } from '@/contexts/ThemeContext';

interface TabBarIconProps {
  name: string;
  color: string;
  size: number;
}

const icons: Record<string, string> = {
  leaf: '🌿',
  calendar: '📅',
  notifications: '🔔',
  home: '🏠',
  settings: '⚙️',
  plus: '➕',
  profile: '👤',
};

export function TabBarIcon({ name, color, size }: TabBarIconProps) {
  const emoji = icons[name] || '•';

  return (
    <View style={{ width: size, height: size, alignItems: 'center', justifyContent: 'center' }}>
      <Text style={{ fontSize: size * 0.7 }}>{emoji}</Text>
    </View>
  );
}
