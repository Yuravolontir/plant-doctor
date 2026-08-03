import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Image,
  ActivityIndicator,
  TextInput,
  Alert,
  ScrollView,
} from 'react-native';
import { useTheme } from '@/contexts/ThemeContext';
import { Typography, Spacing } from '@/constants/colors';
import { plantsApi, getErrorMessage } from '@/services/api';
import { takePhoto, pickFromGallery } from '@/services/imageHelper';
import { healthColor } from '@/utils/plantHelpers';

export default function AddPlantScreen({ navigation }) {
  const { colors } = useTheme();

  const [step, setStep] = useState('capture');
  const [image, setImage] = useState(null);
  const [analysis, setAnalysis] = useState(null);
  const [plantName, setPlantName] = useState('');
  const [error, setError] = useState(null);

  // Camera and gallery do the same thing once we have a photo, so both
  // buttons go through here — `getPhoto` is whichever one the user picked.
  const choosePhoto = async (getPhoto) => {
    setError(null);
    try {
      const photo = await getPhoto();
      if (!photo) return; // user backed out

      setImage(photo);
      await analyzeImage(photo.base64);
    } catch (err) {
      setError(getErrorMessage(err));
    }
  };

  const analyzeImage = async (base64) => {
    setStep('analyzing');
    try {
      const response = await plantsApi.analyze(base64);

      setAnalysis(response.data);
      setPlantName(response.data.Species || ''); // pre-fill with what AI found
      setStep('preview');
    } catch (err) {
      setError(getErrorMessage(err));
      setStep('capture');
    }
  };

  const handleRetake = () => {
    setImage(null);
    setAnalysis(null);
    setPlantName('');
    setError(null);
    setStep('capture');
  };

  const handleSave = async () => {
    if (!plantName.trim()) {
      Alert.alert('Error', 'Please enter a name for your plant');
      return;
    }
    if (!image) {
      Alert.alert('Error', 'No photo to save');
      return;
    }

    setStep('saving');
    try {
      await plantsApi.create(plantName.trim(), image.base64);
      Alert.alert(
        '🌱 Plant Added!',
        `${plantName} has been added to your collection.`,
        [{ text: 'OK', onPress: () => navigation.goBack() }]
      );
    } catch (err) {
      Alert.alert('Error', getErrorMessage(err));
      setStep('preview');
    }
  };

  // ---------- STEP: CAPTURE ----------
  if (step === 'capture') {
    return (
      <View style={[styles.container, { backgroundColor: colors.background }]}>
        <ScrollView contentContainerStyle={styles.captureContent}>
          <View style={styles.header}>
            <Text style={[styles.title, { color: colors.text }]}>
              Add New Plant
            </Text>
            <Text style={[styles.subtitle, { color: colors.textSecondary }]}>
              Take a photo or choose from gallery to identify your plant with AI
              🤖
            </Text>
          </View>

          <View style={styles.illustration}>
            <Text style={styles.illustrationEmoji}>📸</Text>
            <Text
              style={[styles.illustrationText, { color: colors.textSecondary }]}
            >
              Point your camera at a plant
            </Text>
          </View>

          {error && (
            <View
              style={[
                styles.errorBox,
                { backgroundColor: `${colors.error}15` },
              ]}
            >
              <Text style={[styles.errorText, { color: colors.error }]}>
                {error}
              </Text>
            </View>
          )}

          <TouchableOpacity
            style={[styles.primaryButton, { backgroundColor: colors.primary }]}
            onPress={() => choosePhoto(takePhoto)}
          >
            <Text style={styles.primaryButtonText}>📷 Take Photo</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.secondaryButton, { borderColor: colors.primary }]}
            onPress={() => choosePhoto(pickFromGallery)}
          >
            <Text
              style={[styles.secondaryButtonText, { color: colors.primary }]}
            >
              🖼️ Choose from Gallery
            </Text>
          </TouchableOpacity>

          <Text style={[styles.hintText, { color: colors.textSecondary }]}>
            Tip: Take a clear, well-lit photo for best AI results.
          </Text>
        </ScrollView>
      </View>
    );
  }

  // ---------- STEP: ANALYZING ----------
  if (step === 'analyzing') {
    return (
      <View style={[styles.container, { backgroundColor: colors.background }]}>
        <View style={styles.analyzingContent}>
          {image && (
            <Image source={{ uri: image.uri }} style={styles.analyzingPhoto} />
          )}
          <View style={styles.analyzingOverlay}>
            <ActivityIndicator size="large" color={colors.primary} />
            <Text style={[styles.analyzingTitle, { color: colors.text }]}>
              Analyzing your plant... 🤖
            </Text>
            <Text
              style={[
                styles.analyzingSubtitle,
                { color: colors.textSecondary },
              ]}
            >
              Identifying species, health status, and care needs
            </Text>
          </View>
        </View>
      </View>
    );
  }

  // ---------- STEP: PREVIEW ----------
  if (step === 'preview' && analysis) {
    return (
      <ScrollView
        style={[styles.container, { backgroundColor: colors.background }]}
      >
        {/* Photo */}
        {image && (
          <View style={styles.previewPhotoContainer}>
            <Image source={{ uri: image.uri }} style={styles.previewPhoto} />
            <TouchableOpacity
              style={[
                styles.retakeButton,
                { backgroundColor: colors.overlayDark },
              ]}
              onPress={handleRetake}
            >
              <Text style={styles.retakeButtonText}>↻ Retake</Text>
            </TouchableOpacity>
          </View>
        )}

        {/* AI Results */}
        <View style={[styles.section, { backgroundColor: colors.surface }]}>
          <Text style={[styles.sectionTitle, { color: colors.text }]}>
            🤖 AI Analysis Results
          </Text>

          {/* Species */}
          <View style={styles.resultRow}>
            <Text style={[styles.resultLabel, { color: colors.textSecondary }]}>
              Identified Species
            </Text>
            <Text style={[styles.resultValue, { color: colors.text }]}>
              {analysis.Species || 'Unknown'}
            </Text>
          </View>

          {/* Health */}
          <View style={styles.resultRow}>
            <Text style={[styles.resultLabel, { color: colors.textSecondary }]}>
              Health Status
            </Text>
            <View
              style={[
                styles.healthBadge,
                {
                  backgroundColor: healthColor(analysis.Health.Status, colors),
                },
              ]}
            >
              <Text style={styles.healthBadgeText}>
                {analysis.Health.Status}
              </Text>
            </View>
          </View>

          {analysis.Health.Description && (
            <Text
              style={[
                styles.healthDescription,
                { color: colors.textSecondary },
              ]}
            >
              {analysis.Health.Description}
            </Text>
          )}

          {/* Watering */}
          <View style={styles.subsection}>
            <Text style={[styles.subsectionTitle, { color: colors.text }]}>
              💧 Watering
            </Text>
            <Text
              style={[styles.subsectionValue, { color: colors.textSecondary }]}
            >
              {analysis.Watering.Frequency}
            </Text>
            <Text
              style={[styles.subsectionValue, { color: colors.textSecondary }]}
            >
              {analysis.Watering.Instructions}
            </Text>
          </View>

          {/* Care */}
          <View style={styles.subsection}>
            <Text style={[styles.subsectionTitle, { color: colors.text }]}>
              ☀️ Care
            </Text>
            {analysis.Care.Light && (
              <Text
                style={[
                  styles.subsectionValue,
                  { color: colors.textSecondary },
                ]}
              >
                💡 Light: {analysis.Care.Light}
              </Text>
            )}
            {analysis.Care.Humidity && (
              <Text
                style={[
                  styles.subsectionValue,
                  { color: colors.textSecondary },
                ]}
              >
                💦 Humidity: {analysis.Care.Humidity}
              </Text>
            )}
            {analysis.Care.Temperature && (
              <Text
                style={[
                  styles.subsectionValue,
                  { color: colors.textSecondary },
                ]}
              >
                🌡️ Temperature: {analysis.Care.Temperature}
              </Text>
            )}
          </View>
        </View>

        {/* Name Input */}
        <View style={[styles.section, { backgroundColor: colors.surface }]}>
          <Text style={[styles.sectionTitle, { color: colors.text }]}>
            Name Your Plant
          </Text>
          <TextInput
            style={[
              styles.nameInput,
              {
                backgroundColor: colors.background,
                color: colors.text,
                borderColor: colors.border,
              },
            ]}
            placeholder="e.g. Living Room Monstera"
            placeholderTextColor={colors.textSecondary}
            value={plantName}
            onChangeText={setPlantName}
            maxLength={50}
          />
        </View>

        {/* Save Button */}
        <View style={styles.actionContainer}>
          <TouchableOpacity
            style={[styles.saveButton, { backgroundColor: colors.primary }]}
            onPress={handleSave}
          >
            <Text style={styles.saveButtonText}>✓ Add to My Plants</Text>
          </TouchableOpacity>
        </View>

        <View style={{ height: Spacing.xxl }} />
      </ScrollView>
    );
  }

  // ---------- STEP: SAVING ----------
  if (step === 'saving') {
    return (
      <View style={[styles.container, { backgroundColor: colors.background }]}>
        <View style={styles.savingContent}>
          <ActivityIndicator size="large" color={colors.primary} />
          <Text style={[styles.savingText, { color: colors.text }]}>
            Saving your plant...
          </Text>
        </View>
      </View>
    );
  }

  return null;
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  // Capture step
  captureContent: {
    flexGrow: 1,
    paddingHorizontal: Spacing.xl,
    paddingVertical: Spacing.lg,
  },
  header: {
    alignItems: 'center',
    marginBottom: Spacing.xl,
  },
  title: {
    ...Typography.headlineMedium,
    marginBottom: Spacing.sm,
  },
  subtitle: {
    ...Typography.bodyLarge,
    textAlign: 'center',
  },
  illustration: {
    alignItems: 'center',
    paddingVertical: Spacing.xxl,
  },
  illustrationEmoji: {
    fontSize: 80,
    marginBottom: Spacing.md,
  },
  illustrationText: {
    ...Typography.bodyLarge,
  },
  errorBox: {
    borderRadius: 8,
    padding: Spacing.md,
    marginBottom: Spacing.lg,
  },
  errorText: {
    ...Typography.bodyMedium,
    textAlign: 'center',
  },
  primaryButton: {
    borderRadius: 8,
    padding: Spacing.lg,
    alignItems: 'center',
    marginBottom: Spacing.md,
  },
  primaryButtonText: {
    ...Typography.titleMedium,
    color: '#fff',
    fontWeight: 'bold',
  },
  secondaryButton: {
    borderRadius: 8,
    padding: Spacing.lg,
    alignItems: 'center',
    borderWidth: 2,
    marginBottom: Spacing.xl,
  },
  secondaryButtonText: {
    ...Typography.titleMedium,
    fontWeight: 'bold',
  },
  hintText: {
    ...Typography.bodyMedium,
    textAlign: 'center',
  },
  // Analyzing step
  analyzingContent: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: Spacing.xl,
  },
  analyzingPhoto: {
    width: 240,
    height: 240,
    borderRadius: 16,
    marginBottom: Spacing.xl,
    opacity: 0.5,
  },
  analyzingOverlay: {
    alignItems: 'center',
  },
  analyzingTitle: {
    ...Typography.headlineMedium,
    marginTop: Spacing.lg,
    marginBottom: Spacing.sm,
  },
  analyzingSubtitle: {
    ...Typography.bodyLarge,
    textAlign: 'center',
  },
  // Preview step
  previewPhotoContainer: {
    position: 'relative',
    width: '100%',
    height: 280,
  },
  previewPhoto: {
    width: '100%',
    height: '100%',
  },
  retakeButton: {
    position: 'absolute',
    top: Spacing.md,
    right: Spacing.md,
    borderRadius: 20,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.xs,
  },
  retakeButtonText: {
    ...Typography.labelLarge,
    color: '#fff',
    fontWeight: 'bold',
  },
  section: {
    marginHorizontal: Spacing.lg,
    marginVertical: Spacing.sm,
    borderRadius: 12,
    padding: Spacing.lg,
  },
  sectionTitle: {
    ...Typography.titleLarge,
    marginBottom: Spacing.md,
  },
  resultRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: Spacing.sm,
  },
  resultLabel: {
    ...Typography.bodyLarge,
  },
  resultValue: {
    ...Typography.bodyLarge,
    fontWeight: '600',
    flex: 1,
    textAlign: 'right',
  },
  healthBadge: {
    borderRadius: 12,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.xs,
  },
  healthBadgeText: {
    ...Typography.labelLarge,
    color: '#fff',
    fontWeight: 'bold',
  },
  healthDescription: {
    ...Typography.bodyMedium,
    marginTop: Spacing.sm,
  },
  subsection: {
    marginTop: Spacing.lg,
    paddingTop: Spacing.md,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: '#ccc',
  },
  subsectionTitle: {
    ...Typography.titleMedium,
    marginBottom: Spacing.sm,
  },
  subsectionValue: {
    ...Typography.bodyMedium,
    marginBottom: Spacing.xs,
    lineHeight: 20,
  },
  nameInput: {
    ...Typography.bodyLarge,
    borderWidth: 1,
    borderRadius: 8,
    padding: Spacing.md,
  },
  actionContainer: {
    paddingHorizontal: Spacing.lg,
    marginTop: Spacing.md,
  },
  saveButton: {
    borderRadius: 8,
    padding: Spacing.lg,
    alignItems: 'center',
  },
  saveButtonText: {
    ...Typography.titleLarge,
    color: '#fff',
    fontWeight: 'bold',
  },
  // Saving step
  savingContent: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  savingText: {
    ...Typography.bodyLarge,
    marginTop: Spacing.lg,
  },
});
