import * as ImagePicker from 'expo-image-picker';
import * as Camera from 'expo-camera';
import { Platform } from 'react-native';

export interface CapturedImage {
  uri: string;
  base64: string;
  width?: number;
  height?: number;
}

/**
 * Request camera permission.
 * Returns true if granted.
 */
export async function requestCameraPermission(): Promise<boolean> {
  if (Platform.OS === 'web') return false;

  const { status } = await Camera.requestCameraPermissionsAsync();
  return status === 'granted';
}

/**
 * Request media library (gallery) permission.
 * Returns true if granted.
 */
export async function requestGalleryPermission(): Promise<boolean> {
  if (Platform.OS === 'web') return true;

  const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
  return status === 'granted';
}

/**
 * Pick an image from the device gallery.
 * Returns the image with base64 data, or null if cancelled.
 */
export async function pickFromGallery(): Promise<CapturedImage | null> {
  const hasPermission = await requestGalleryPermission();
  if (!hasPermission) {
    throw new Error('Gallery permission denied. Please enable it in Settings.');
  }

  const result = await ImagePicker.launchImageLibraryAsync({
    mediaTypes: ImagePicker.MediaTypeOptions.Images,
    allowsEditing: true,
    aspect: [1, 1],
    quality: 0.7, // 0.7 balances quality vs. upload size
    base64: true,
  });

  if (result.canceled || !result.assets || result.assets.length === 0) {
    return null;
  }

  const asset = result.assets[0];
  if (!asset.base64) {
    throw new Error('Failed to get image data.');
  }

  return {
    uri: asset.uri,
    base64: asset.base64,
    width: asset.width,
    height: asset.height,
  };
}

/**
 * Take a photo using the device camera via ImagePicker.
 * Let ImagePicker handle permission requests itself (more reliable than
 * pre-checking via expo-camera).
 * Returns the image with base64 data, or null if cancelled.
 */
export async function takePhoto(): Promise<CapturedImage | null> {
  // Request camera permission first (needed for ImagePicker camera on some platforms)
  const perm = await ImagePicker.requestCameraPermissionsAsync();
  if (!perm.granted) {
    throw new Error(
      'Camera permission denied. Please enable camera access for this app in your phone Settings.'
    );
  }

  const result = await ImagePicker.launchCameraAsync({
    allowsEditing: true,
    aspect: [1, 1],
    quality: 0.7,
    base64: true,
  });

  if (result.canceled || !result.assets || result.assets.length === 0) {
    return null;
  }

  const asset = result.assets[0];
  if (!asset.base64) {
    throw new Error('Failed to get image data from camera.');
  }

  return {
    uri: asset.uri,
    base64: asset.base64,
    width: asset.width,
    height: asset.height,
  };
}
