import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Alert,
  ActivityIndicator,
} from 'react-native';
import { useAuth } from '@/contexts/AuthContext';
import { useTheme } from '@/contexts/ThemeContext';
import { Typography, Spacing } from '@/constants/colors';
import { API_URL } from '@/constants/config';

export default function LoginScreen({ navigation }: any) {
  const { colors } = useTheme();
  const { login } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);

  const validateEmail = (email: string) => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
  };

  const validatePassword = (password: string) => {
    return password.length >= 8;
  };

  // Diagnostic: shows whether the device can reach the API at all,
  // and exactly which address it is using.
  const handleTestConnection = async () => {
    setLoading(true);
    try {
      const res = await fetch(`${API_URL}/swagger/v1/swagger.json`);
      Alert.alert(
        res.ok ? 'Connected' : 'Server reachable, unexpected reply',
        `Server: ${API_URL}\nStatus: ${res.status}`
      );
    } catch (e: any) {
      Alert.alert(
        'Cannot reach server',
        `Server: ${API_URL}\n\n${e?.message ?? 'Unknown error'}`
      );
    } finally {
      setLoading(false);
    }
  };

  const handleLogin = async () => {
    // Validation
    if (!email || !password) {
      Alert.alert('Error', 'Please fill in all fields');
      return;
    }

    if (!validateEmail(email)) {
      Alert.alert('Error', 'Please enter a valid email address');
      return;
    }

    if (!validatePassword(password)) {
      Alert.alert('Error', 'Password must be at least 8 characters');
      return;
    }

    setLoading(true);
    try {
      await login(email, password);
      // Navigation will be handled by auth context
    } catch (error: any) {
      // Show the server it tried to reach — makes a misconfigured build obvious
      Alert.alert(
        'Login Failed',
        `${error.message || 'Invalid email or password'}\n\nServer: ${API_URL}`
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <View style={styles.content}>
        <Text style={[styles.title, { color: colors.text }]}>
          Welcome Back! 👋
        </Text>
        <Text style={[styles.serverNote, { color: colors.textSecondary }]}>
          {API_URL}
        </Text>

        <View style={styles.form}>
          <TextInput
            style={[
              styles.input,
              {
                backgroundColor: colors.surface,
                color: colors.text,
                borderColor: colors.border,
              },
            ]}
            placeholder="Email"
            placeholderTextColor={colors.textSecondary}
            value={email}
            onChangeText={setEmail}
            keyboardType="email-address"
            autoCapitalize="none"
          />

          <TextInput
            style={[
              styles.input,
              {
                backgroundColor: colors.surface,
                color: colors.text,
                borderColor: colors.border,
              },
            ]}
            placeholder="Password"
            placeholderTextColor={colors.textSecondary}
            value={password}
            onChangeText={setPassword}
            secureTextEntry
          />

          <TouchableOpacity
            style={[styles.button, { backgroundColor: colors.primary }]}
            onPress={handleLogin}
            disabled={loading}
          >
            {loading ? (
              <ActivityIndicator color="#fff" />
            ) : (
              <Text style={styles.buttonText}>Login</Text>
            )}
          </TouchableOpacity>

          <TouchableOpacity onPress={handleTestConnection}>
            <Text style={[styles.link, { color: colors.textSecondary }]}>
              Test connection
            </Text>
          </TouchableOpacity>
        </View>

        <View style={styles.footer}>
          <Text style={[styles.footerText, { color: colors.textSecondary }]}>
            Don't have an account?
          </Text>
          <TouchableOpacity onPress={() => navigation.navigate('Register')}>
            <Text style={[styles.link, { color: colors.primary }]}>
              Register
            </Text>
          </TouchableOpacity>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  content: {
    flex: 1,
    justifyContent: 'center',
    paddingHorizontal: Spacing.xl,
  },
  title: {
    ...Typography.headlineLarge,
    textAlign: 'center',
    marginBottom: Spacing.sm,
  },
  serverNote: {
    ...Typography.bodyMedium,
    textAlign: 'center',
    marginBottom: Spacing.xl,
    fontSize: 11,
  },
  form: {
    marginBottom: Spacing.xxl,
  },
  input: {
    ...Typography.bodyLarge,
    borderWidth: 1,
    borderRadius: 8,
    padding: Spacing.md,
    marginBottom: Spacing.md,
  },
  button: {
    ...Typography.titleMedium,
    borderRadius: 8,
    padding: Spacing.md,
    alignItems: 'center',
    marginTop: Spacing.md,
  },
  buttonText: {
    color: '#fff',
    fontWeight: 'bold',
  },
  link: {
    ...Typography.bodyLarge,
    textAlign: 'center',
    marginTop: Spacing.md,
    fontWeight: '600',
  },
  footer: {
    alignItems: 'center',
  },
  footerText: {
    ...Typography.bodyLarge,
    textAlign: 'center',
  },
});
