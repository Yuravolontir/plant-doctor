import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  Alert,
  Switch,
} from 'react-native';
import { useAuth } from '@/contexts/AuthContext';
import { useTheme } from '@/contexts/ThemeContext';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Typography, Spacing } from '@/constants/colors';
import { APP_CONFIG } from '@/constants/config';
import { screenTopPadding } from '@/utils/plantHelpers';

export default function ProfileScreen({ navigation }) {
  const { user, logout } = useAuth();
  const { theme, toggleTheme, colors } = useTheme();
  const insets = useSafeAreaInsets();

  const handleLogout = () => {
    Alert.alert('Logout', 'Are you sure you want to log out?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Logout',
        style: 'destructive',
        onPress: () => logout(),
      },
    ]);
  };

  const SettingRow = ({ icon, label, children, showDivider = true }) => (
    <View
      style={[
        styles.settingRow,
        showDivider && {
          borderBottomColor: colors.border,
          borderBottomWidth: StyleSheet.hairlineWidth,
        },
      ]}
    >
      <View style={styles.settingLeft}>
        <Text style={styles.settingIcon}>{icon}</Text>
        <Text style={[styles.settingLabel, { color: colors.text }]}>
          {label}
        </Text>
      </View>
      {children}
    </View>
  );

  return (
    <ScrollView
      style={[styles.container, { backgroundColor: colors.background }]}
      contentContainerStyle={{ paddingBottom: Spacing.xl }}
    >
      {/* Header */}
      <View
        style={[
          styles.header,
          {
            backgroundColor: colors.primary,
            paddingTop: screenTopPadding(insets) + Spacing.xxl,
          },
        ]}
      >
        <View style={styles.avatarContainer}>
          <Text style={styles.avatarText}>
            {user?.Email?.charAt(0).toUpperCase() || '🌱'}
          </Text>
        </View>
        <Text style={styles.userName}>{user?.Email || 'Plant Lover'}</Text>
        <Text style={styles.userBadge}>🌿 Plant Doctor Member</Text>
      </View>

      {/* Appearance Section */}
      <View style={styles.sectionHeader}>
        <Text
          style={[styles.sectionHeaderText, { color: colors.textSecondary }]}
        >
          APPEARANCE
        </Text>
      </View>
      <View style={[styles.card, { backgroundColor: colors.surface }]}>
        <SettingRow icon="🌙" label="Dark Mode">
          <Switch
            value={theme === 'dark'}
            onValueChange={toggleTheme}
            trackColor={{ false: colors.border, true: colors.primary }}
            thumbColor="#fff"
          />
        </SettingRow>
      </View>

      {/* Account Section */}
      <View style={styles.sectionHeader}>
        <Text
          style={[styles.sectionHeaderText, { color: colors.textSecondary }]}
        >
          ACCOUNT
        </Text>
      </View>
      <View style={[styles.card, { backgroundColor: colors.surface }]}>
        <SettingRow icon="📧" label="Email">
          <Text style={[styles.settingValue, { color: colors.textSecondary }]}>
            {user?.Email || 'Not set'}
          </Text>
        </SettingRow>
        <SettingRow icon="📅" label="Member Since">
          <Text style={[styles.settingValue, { color: colors.textSecondary }]}>
            {user?.CreatedAt
              ? new Date(user.CreatedAt).toLocaleDateString('en-US', {
                  month: 'short',
                  year: 'numeric',
                })
              : 'Unknown'}
          </Text>
        </SettingRow>
      </View>

      {/* About Section */}
      <View style={styles.sectionHeader}>
        <Text
          style={[styles.sectionHeaderText, { color: colors.textSecondary }]}
        >
          ABOUT
        </Text>
      </View>
      <View style={[styles.card, { backgroundColor: colors.surface }]}>
        <SettingRow icon="📱" label="App Version">
          <Text style={[styles.settingValue, { color: colors.textSecondary }]}>
            v{APP_CONFIG.version}
          </Text>
        </SettingRow>
        <SettingRow icon="🤖" label="AI Powered By">
          <Text style={[styles.settingValue, { color: colors.textSecondary }]}>
            Plant.id API
          </Text>
        </SettingRow>
        <SettingRow icon="ℹ️" label="About Plant Doctor" showDivider={false}>
          <Text style={[styles.settingValue, { color: colors.primary }]}>
            ›
          </Text>
        </SettingRow>
      </View>

      {/* Logout Button */}
      <View style={styles.logoutContainer}>
        <TouchableOpacity
          style={[styles.logoutButton, { borderColor: colors.error }]}
          onPress={handleLogout}
        >
          <Text style={[styles.logoutButtonText, { color: colors.error }]}>
            🚪 Logout
          </Text>
        </TouchableOpacity>
      </View>

      {/* Footer */}
      <View style={styles.footer}>
        <Text style={[styles.footerText, { color: colors.textSecondary }]}>
          Made with 🌱 for plant lovers
        </Text>
        <Text style={[styles.footerVersion, { color: colors.textSecondary }]}>
          Plant Doctor v{APP_CONFIG.version}
        </Text>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    alignItems: 'center',
    paddingVertical: Spacing.xxl,
    paddingHorizontal: Spacing.lg,
  },
  avatarContainer: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: 'rgba(255,255,255,0.3)',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: Spacing.md,
  },
  avatarText: {
    fontSize: 36,
    fontWeight: 'bold',
    color: '#fff',
  },
  userName: {
    ...Typography.titleLarge,
    color: '#fff',
    fontWeight: 'bold',
    marginBottom: Spacing.xs,
  },
  userBadge: {
    ...Typography.bodyMedium,
    color: 'rgba(255,255,255,0.9)',
  },
  sectionHeader: {
    paddingHorizontal: Spacing.lg,
    paddingTop: Spacing.lg,
    paddingBottom: Spacing.sm,
  },
  sectionHeaderText: {
    ...Typography.labelLarge,
    fontSize: 12,
    letterSpacing: 1,
  },
  card: {
    marginHorizontal: Spacing.lg,
    borderRadius: 12,
    paddingHorizontal: Spacing.lg,
  },
  settingRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: Spacing.md,
  },
  settingLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
  },
  settingIcon: {
    fontSize: 20,
  },
  settingLabel: {
    ...Typography.bodyLarge,
  },
  settingValue: {
    ...Typography.bodyMedium,
  },
  logoutContainer: {
    paddingHorizontal: Spacing.lg,
    marginTop: Spacing.xl,
  },
  logoutButton: {
    borderRadius: 12,
    padding: Spacing.md,
    alignItems: 'center',
    borderWidth: 1.5,
  },
  logoutButtonText: {
    ...Typography.titleMedium,
    fontWeight: '600',
  },
  footer: {
    alignItems: 'center',
    paddingVertical: Spacing.xl,
  },
  footerText: {
    ...Typography.bodyMedium,
    marginBottom: Spacing.xs,
  },
  footerVersion: {
    ...Typography.bodyMedium,
    fontSize: 12,
  },
});
