import { createNavigationContainerRef } from '@react-navigation/native';

/**
 * Navigation reference usable outside React components —
 * needed to open a screen when the user taps a notification.
 */
export const navigationRef = createNavigationContainerRef();

export function navigate(name: string, params?: object) {
  if (navigationRef.isReady()) {
    // @ts-expect-error - route names are not statically typed here
    navigationRef.navigate(name, params);
  }
}
