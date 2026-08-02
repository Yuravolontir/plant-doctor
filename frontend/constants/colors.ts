export interface Colors {
  // Primary colors
  primary: string;
  primaryLight: string;
  primaryDark: string;

  // Background & Surface
  background: string;
  surface: string;

  // Text colors
  text: string;
  textSecondary: string;

  // UI Elements
  border: string;
  error: string;
  warning: string;
  success: string;
  info: string;

  // Overlay
  overlay: string;
  overlayDark: string;
}

export const Theme: Record<'light' | 'dark', Colors> = {
  light: {
    // Primary - Green plant theme
    primary: '#4CAF50',
    primaryLight: '#8BC34A',
    primaryDark: '#388E3C',

    // Background & Surface
    background: '#F5F5F5',
    surface: '#FFFFFF',

    // Text colors
    text: '#212121',
    textSecondary: '#757575',

    // UI Elements
    border: '#E0E0E0',
    error: '#F44336',
    warning: '#FF9800',
    success: '#4CAF50',
    info: '#2196F3',

    // Overlay
    overlay: 'rgba(0, 0, 0, 0.5)',
    overlayDark: 'rgba(0, 0, 0, 0.7)',
  },
  dark: {
    // Primary - Lighter green for dark mode
    primary: '#66BB6A',
    primaryLight: '#81C784',
    primaryDark: '#43A047',

    // Background & Surface
    background: '#121212',
    surface: '#1E1E1E',

    // Text colors
    text: '#FFFFFF',
    textSecondary: '#B0B0B0',

    // UI Elements
    border: '#333333',
    error: '#EF5350',
    warning: '#FFA726',
    success: '#66BB6A',
    info: '#42A5F5',

    // Overlay
    overlay: 'rgba(0, 0, 0, 0.7)',
    overlayDark: 'rgba(0, 0, 0, 0.85)',
  },
};

export const Spacing = {
  xs: 4,
  sm: 8,
  md: 16,
  lg: 24,
  xl: 32,
  xxl: 48,
};

export const Typography = {
  displayLarge: {
    fontSize: 57,
    lineHeight: 64,
    fontWeight: '400' as const,
  },
  displayMedium: {
    fontSize: 45,
    lineHeight: 52,
    fontWeight: '400' as const,
  },
  headlineLarge: {
    fontSize: 32,
    lineHeight: 40,
    fontWeight: '400' as const,
  },
  headlineMedium: {
    fontSize: 28,
    lineHeight: 36,
    fontWeight: '400' as const,
  },
  titleLarge: {
    fontSize: 22,
    lineHeight: 28,
    fontWeight: '400' as const,
  },
  titleMedium: {
    fontSize: 16,
    lineHeight: 24,
    fontWeight: '500' as const,
  },
  bodyLarge: {
    fontSize: 16,
    lineHeight: 24,
    fontWeight: '400' as const,
  },
  bodyMedium: {
    fontSize: 14,
    lineHeight: 20,
    fontWeight: '400' as const,
  },
  labelLarge: {
    fontSize: 14,
    lineHeight: 20,
    fontWeight: '500' as const,
  },
};
