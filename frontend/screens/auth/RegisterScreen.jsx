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

export default function RegisterScreen({ navigation }) {
  const { colors } = useTheme();
  const { register } = useAuth();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [loading, setLoading] = useState(false);

  // One message per field, shown under the field it belongs to.
  const [errors, setErrors] = useState({});

  const handleRegister = async () => {
    setErrors({});

    if (!email || !password || !confirmPassword) {
      Alert.alert('Error', 'Please fill in all fields');
      return;
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setErrors({ email: 'Invalid email format' });
      return;
    }

    // Must be long enough and mix letter cases with a digit.
    const strongEnough =
      password.length >= 8 &&
      /[A-Z]/.test(password) &&
      /[a-z]/.test(password) &&
      /[0-9]/.test(password);

    if (!strongEnough) {
      setErrors({
        password: 'Use 8+ characters with upper, lower and a number',
      });
      return;
    }

    if (password !== confirmPassword) {
      setErrors({ confirmPassword: 'Passwords do not match' });
      return;
    }

    setLoading(true);
    try {
      await register(email, password);
      // AuthContext logs us in; Navigation switches screens by itself.
    } catch (error) {
      Alert.alert('Registration Failed', error.message);
    } finally {
      setLoading(false);
    }
  };

  // A field's border turns red while it has an error.
  const inputStyle = (fieldName) => [
    styles.input,
    {
      backgroundColor: colors.surface,
      color: colors.text,
      borderColor: errors[fieldName] ? colors.error : colors.border,
    },
  ];

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <View style={styles.content}>
        <Text style={[styles.title, { color: colors.text }]}>
          Create Account 🌱
        </Text>

        <View style={styles.form}>
          <TextInput
            style={inputStyle('email')}
            placeholder="Email"
            placeholderTextColor={colors.textSecondary}
            value={email}
            onChangeText={setEmail}
            keyboardType="email-address"
            autoCapitalize="none"
          />
          {errors.email ? (
            <Text style={[styles.errorText, { color: colors.error }]}>
              {errors.email}
            </Text>
          ) : null}

          <TextInput
            style={inputStyle('password')}
            placeholder="Password (8+ chars, upper, lower, number)"
            placeholderTextColor={colors.textSecondary}
            value={password}
            onChangeText={setPassword}
            secureTextEntry
          />
          {errors.password ? (
            <Text style={[styles.errorText, { color: colors.error }]}>
              {errors.password}
            </Text>
          ) : null}

          <TextInput
            style={inputStyle('confirmPassword')}
            placeholder="Confirm Password"
            placeholderTextColor={colors.textSecondary}
            value={confirmPassword}
            onChangeText={setConfirmPassword}
            secureTextEntry
          />
          {errors.confirmPassword ? (
            <Text style={[styles.errorText, { color: colors.error }]}>
              {errors.confirmPassword}
            </Text>
          ) : null}

          <TouchableOpacity
            style={[styles.button, { backgroundColor: colors.primary }]}
            onPress={handleRegister}
            disabled={loading}
          >
            {loading ? (
              <ActivityIndicator color="#fff" />
            ) : (
              <Text style={styles.buttonText}>Register</Text>
            )}
          </TouchableOpacity>
        </View>

        <View style={styles.footer}>
          <Text style={[styles.footerText, { color: colors.textSecondary }]}>
            Already have an account?
          </Text>
          <TouchableOpacity onPress={() => navigation.navigate('Login')}>
            <Text style={[styles.link, { color: colors.primary }]}>Login</Text>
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
    marginBottom: Spacing.xxl,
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
  errorText: {
    ...Typography.bodyMedium,
    marginTop: -Spacing.sm,
    marginBottom: Spacing.sm,
  },
  button: {
    borderRadius: 8,
    padding: Spacing.md,
    alignItems: 'center',
    marginTop: Spacing.md,
  },
  buttonText: {
    ...Typography.titleMedium,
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
