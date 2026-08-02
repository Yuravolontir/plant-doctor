import React, { useEffect } from 'react';
import { View, Text, StyleSheet, ActivityIndicator } from 'react-native';
import { useTheme } from '@/contexts/ThemeContext';
import { Typography, Spacing } from '@/constants/colors';

export default function SplashScreen() {
  const { colors } = useTheme();

  useEffect(() => {
    // Auto-navigate after 2 seconds
    const timer = setTimeout(() => {
      // Navigation will be handled by auth context
    }, 2000);

    return () => clearTimeout(timer);
  }, []);

  return (
    <View style={[styles.container, { backgroundColor: colors.primary }]}>
      <View style={styles.content}>
        <Text style={styles.logo}>🌱</Text>
        <Text style={[styles.title, { color: colors.surface }]}>
          Plant Doctor
        </Text>
        <Text style={[styles.subtitle, { color: colors.primaryLight }]}>
          Your AI Plant Care Assistant
        </Text>
        <Text style={[styles.subtitle, { color: colors.surface, marginTop: 20 }]}>
          [DEBUG: if you see this, new code loaded]
        </Text>

        <ActivityIndicator
          size="large"
          color={colors.surface}
          style={styles.spinner}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  content: {
    alignItems: 'center',
    paddingHorizontal: Spacing.lg,
  },
  logo: {
    fontSize: 80,
    marginBottom: Spacing.md,
  },
  title: {
    ...Typography.headlineLarge,
    fontWeight: 'bold',
    marginBottom: Spacing.sm,
  },
  subtitle: {
    ...Typography.bodyLarge,
    marginBottom: Spacing.xxl * 2,
  },
  spinner: {
    marginTop: Spacing.lg,
  },
});
