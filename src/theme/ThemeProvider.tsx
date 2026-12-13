import AsyncStorage from '@react-native-async-storage/async-storage';
import {
  createContext,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import { useColorScheme } from 'react-native';

import { darkTheme } from './themes/dark';
import { lightTheme } from './themes/light';
import { isThemePreference, resolveTheme, THEME_PREFERENCE_STORAGE_KEY } from './theme-utils';
import type { Theme, ThemePreference } from './types';

export type ThemeContextValue = {
  preference: ThemePreference;
  theme: Theme;
  setPreference: (preference: ThemePreference) => void;
};

export const ThemeContext = createContext<ThemeContextValue | null>(null);

export function ThemeProvider({ children }: { children: ReactNode }) {
  const systemScheme = useColorScheme();
  const [preference, setPreferenceState] = useState<ThemePreference>('system');
  const [isPreferenceLoaded, setIsPreferenceLoaded] = useState(false);
  const hasUserSelectedPreferenceRef = useRef(false);

  useEffect(() => {
    let isActive = true;

    // A storage failure falls back to following the system appearance instead of blocking launch.
    AsyncStorage.getItem(THEME_PREFERENCE_STORAGE_KEY)
      .then((storedPreference) => {
        if (isActive && !hasUserSelectedPreferenceRef.current && isThemePreference(storedPreference)) {
          setPreferenceState(storedPreference);
        }
      })
      .catch(() => undefined)
      .finally(() => {
        if (isActive) {
          setIsPreferenceLoaded(true);
        }
      });

    return () => {
      isActive = false;
    };
  }, []);

  const setPreference = useCallback((nextPreference: ThemePreference) => {
    hasUserSelectedPreferenceRef.current = true;
    setPreferenceState(nextPreference);
    AsyncStorage.setItem(THEME_PREFERENCE_STORAGE_KEY, nextPreference).catch(() => undefined);
  }, []);

  const theme = resolveTheme(preference, systemScheme) === 'light' ? lightTheme : darkTheme;

  const value = useMemo(
    () => ({ preference, theme, setPreference }),
    [preference, theme, setPreference]
  );

  if (!isPreferenceLoaded) {
    return null;
  }

  return <ThemeContext value={value}>{children}</ThemeContext>;
}
