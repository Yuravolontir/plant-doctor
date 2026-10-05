import { createContext, useContext, useEffect, useState } from 'react';
import { useColorScheme } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { buildThemes } from '@/theme/theme';

const ThemeContext = createContext(undefined);
const STORAGE_KEY = 'theme_mode';

// mode is 'system', 'light' or 'dark'. 'system' follows the phone setting.
export function ThemeProvider({ children }) {
  const systemScheme = useColorScheme();
  const [mode, setModeState] = useState('system');

  useEffect(() => {
    AsyncStorage.getItem(STORAGE_KEY)
      .then((saved) => {
        if (saved) setModeState(saved);
      })
      .catch(() => {});
  }, []);

  function setMode(newMode) {
    setModeState(newMode);
    AsyncStorage.setItem(STORAGE_KEY, newMode).catch(() => {});
  }

  const isDark = mode === 'dark' || (mode === 'system' && systemScheme === 'dark');
  const themes = buildThemes(isDark);

  return (
    <ThemeContext.Provider value={{ mode, setMode, isDark, ...themes }}>
      {children}
    </ThemeContext.Provider>
  );
}

export function useAppTheme() {
  const context = useContext(ThemeContext);
  if (!context) {
    throw new Error('useAppTheme must be used within ThemeProvider');
  }
  return context;
}
