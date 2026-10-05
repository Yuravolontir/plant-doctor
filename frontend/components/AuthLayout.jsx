import { KeyboardAvoidingView, Platform, ScrollView, StyleSheet, View } from 'react-native';
import { Icon, Text, useTheme } from 'react-native-paper';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

// Green "cover" with the app name on top, form on a paper sheet below.
export default function AuthLayout({ title, subtitle, children }) {
  const { palette, dark } = useTheme();
  const insets = useSafeAreaInsets();
  const coverColor = dark ? '#1F3A2C' : palette.moss;

  return (
    <KeyboardAvoidingView
      style={{ flex: 1, backgroundColor: coverColor }}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled">
        <View style={[styles.cover, { paddingTop: insets.top + 40 }]}>
          <View style={styles.leaves}>
            <Icon source="leaf" size={44} color="#CFE3D3" />
            <Icon source="sprout" size={30} color="#9CC5A9" />
          </View>
          <Text variant="displayMedium" style={styles.wordmark}>
            Plant Doctor
          </Text>
          <Text variant="bodyLarge" style={styles.tagline}>
            Snap a photo. Learn what it is, what it needs, and when it is thirsty.
          </Text>
        </View>

        <View
          style={[
            styles.sheet,
            { backgroundColor: palette.paper, paddingBottom: insets.bottom + 32 },
          ]}
        >
          <Text variant="headlineSmall">{title}</Text>
          {subtitle ? (
            <Text variant="bodyMedium" style={{ color: palette.inkSoft }}>
              {subtitle}
            </Text>
          ) : null}
          <View style={styles.form}>{children}</View>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  scroll: { flexGrow: 1 },
  cover: { paddingHorizontal: 28, paddingBottom: 36, gap: 12 },
  leaves: { flexDirection: 'row', alignItems: 'flex-end', gap: 4, marginBottom: 8 },
  wordmark: { color: '#F6F3E8' },
  tagline: { color: '#CFE3D3', maxWidth: 320 },
  sheet: {
    flexGrow: 1,
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    paddingHorizontal: 24,
    paddingTop: 28,
    gap: 4,
  },
  form: { gap: 14, marginTop: 20 },
});
