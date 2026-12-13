import { DarkTheme, DefaultTheme } from 'expo-router';

import type { Theme } from './types';

export function toNavigationTheme(theme: Theme) {
  const base = theme.mode === 'light' ? DefaultTheme : DarkTheme;

  return {
    ...base,
    colors: {
      ...base.colors,
      primary: theme.colors.textPrimary,
      background: theme.colors.background,
      card: theme.colors.navigation,
      text: theme.colors.textPrimary,
      border: theme.colors.divider,
      notification: theme.colors.textPrimary,
    },
  };
}
