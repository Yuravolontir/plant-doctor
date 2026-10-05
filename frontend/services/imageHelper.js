import * as ImagePicker from 'expo-image-picker';
import { Alert } from 'react-native';

// Photos are sent to the server as base64 text, so we shrink them first:
// 0.7 quality and a square crop keep the request small enough to upload
// quickly while staying clear enough for the AI to identify the plant.
const PHOTO_OPTIONS = {
  allowsEditing: true,
  aspect: [1, 1],
  quality: 0.7,
  base64: true,
};

/**
 * Turn ImagePicker's result into the shape our screens expect,
 * or null if the user backed out.
 */
function readResult(result) {
  if (result.canceled || !result.assets?.length) {
    return null;
  }

  const photo = result.assets[0];
  if (!photo.base64) {
    throw new Error('Could not read the photo. Please try another one.');
  }

  return {
    uri: photo.uri,
    base64: photo.base64,
    width: photo.width,
    height: photo.height,
  };
}

/**
 * Open the camera and take a photo.
 * Returns the photo, or null if the user cancelled.
 */
export async function takePhoto() {
  const permission = await ImagePicker.requestCameraPermissionsAsync();
  if (!permission.granted) {
    throw new Error(
      'Camera access is off. Turn it on for this app in your phone Settings.'
    );
  }

  return readResult(await ImagePicker.launchCameraAsync(PHOTO_OPTIONS));
}

/**
 * Open the photo gallery and pick an existing photo.
 * Returns the photo, or null if the user cancelled.
 */
export async function pickFromGallery() {
  const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
  if (!permission.granted) {
    throw new Error(
      'Photo access is off. Turn it on for this app in your phone Settings.'
    );
  }

  return readResult(await ImagePicker.launchImageLibraryAsync(PHOTO_OPTIONS));
}

/**
 * Ask whether to use the camera or the gallery, then return the photo
 * (or null if the user backed out).
 */
export function choosePhoto(title = 'Add a photo') {
  return new Promise((resolve, reject) => {
    const run = (getPhoto) => () => getPhoto().then(resolve, reject);
    Alert.alert(title, undefined, [
      { text: 'Take photo', onPress: run(takePhoto) },
      { text: 'Choose from gallery', onPress: run(pickFromGallery) },
      { text: 'Cancel', style: 'cancel', onPress: () => resolve(null) },
    ], { cancelable: true, onDismiss: () => resolve(null) });
  });
}
