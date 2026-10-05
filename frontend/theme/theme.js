import { MD3DarkTheme, MD3LightTheme } from 'react-native-paper';
import {
  DarkTheme as NavigationDark,
  DefaultTheme as NavigationLight,
} from '@react-navigation/native';

// The app looks like a herbarium: specimen labels on paper.
// Green is the brand, blue is only used for water, ochre means "look at me".
const palettes = {
  light: {
    paper: '#F2EFE4', // page background
    sheet: '#FBFAF5', // raised surfaces (cards, sheets)
    ink: '#1E2A22', // main text
    inkSoft: '#5B665D', // secondary text
    line: '#DAD6C8', // hairlines and borders
    moss: '#2F5D46', // brand, primary buttons
    mossSoft: '#DCE7DA', // selected chips, soft fills
    rain: '#3B7CA5', // watering
    rainSoft: '#DCEAF2',
    ochre: '#B9832A', // needs attention
    ochreSoft: '#F3E6CC',
    danger: '#A8432F',
  },
  dark: {
    paper: '#131A16',
    sheet: '#1C2520',
    ink: '#E8EBE2',
    inkSoft: '#A3AEA4',
    line: '#2F3A33',
    moss: '#8CC0A0',
    mossSoft: '#27392F',
    rain: '#7FB7DA',
    rainSoft: '#1F3240',
    ochre: '#E0B062',
    ochreSoft: '#3A2F1C',
    danger: '#E58A76',
  },
};

export const fonts = {
  display: 'Fraunces_600SemiBold',
  displayItalic: 'Fraunces_400Regular_Italic',
  regular: 'InstrumentSans_400Regular',
  medium: 'InstrumentSans_500Medium',
  semibold: 'InstrumentSans_600SemiBold',
};

export const spacing = { xs: 4, sm: 8, md: 16, lg: 24, xl: 32 };

// Paper uses these variants for <Text variant="...">.
function buildFonts(base) {
  const result = {};
  for (const [variant, style] of Object.entries(base)) {
    if (typeof style !== 'object') {
      result[variant] = style;
      continue;
    }
    let fontFamily = fonts.regular;
    if (variant.startsWith('display') || variant.startsWith('headline')) {
      fontFamily = fonts.display;
    } else if (variant.startsWith('title')) {
      fontFamily = fonts.semibold;
    } else if (variant.startsWith('label')) {
      fontFamily = fonts.medium;
    }
    // Custom fonts carry their own weight, so the numeric weight is dropped.
    result[variant] = { ...style, fontFamily, fontWeight: 'normal' };
  }
  return result;
}

export function buildThemes(isDark) {
  const c = isDark ? palettes.dark : palettes.light;
  const base = isDark ? MD3DarkTheme : MD3LightTheme;

  const paperTheme = {
    ...base,
    dark: isDark,
    roundness: 4,
    fonts: buildFonts(base.fonts),
    colors: {
      ...base.colors,
      primary: c.moss,
      onPrimary: isDark ? '#10241A' : '#FFFFFF',
      primaryContainer: c.mossSoft,
      onPrimaryContainer: c.ink,
      secondary: c.rain,
      secondaryContainer: c.rainSoft,
      onSecondaryContainer: c.ink,
      tertiary: c.ochre,
      background: c.paper,
      surface: c.sheet,
      surfaceVariant: c.mossSoft,
      onSurface: c.ink,
      onSurfaceVariant: c.inkSoft,
      onBackground: c.ink,
      outline: c.line,
      outlineVariant: c.line,
      error: c.danger,
      elevation: {
        ...base.colors.elevation,
        level0: 'transparent',
        level1: c.sheet,
        level2: c.sheet,
        level3: c.sheet,
      },
    },
    // Our own named colors, read with useTheme().palette
    palette: c,
  };

  const navBase = isDark ? NavigationDark : NavigationLight;
  const navigationTheme = {
    ...navBase,
    colors: {
      ...navBase.colors,
      primary: c.moss,
      background: c.paper,
      card: c.paper,
      text: c.ink,
      border: c.line,
      notification: c.ochre,
    },
  };

  return { paperTheme, navigationTheme };
}
