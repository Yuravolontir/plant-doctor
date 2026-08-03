import React from 'react';
import { View, Text, StyleSheet, ActivityIndicator } from 'react-native';
import { useTheme } from '@/contexts/ThemeContext';
import { Typography, Spacing } from '@/constants/colors';

/**
 * Shown while AuthContext reads the saved login from storage.
 * It has no logic of its own — navigation swaps it out as soon as
 * that check finishes.
 */
export default function SplashScreen() {
  const { colors } = useTheme();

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
    marginBottom: Spacing.xxl,
  },
  spinner: {
    marginTop: Spacing.lg,
  },
});
