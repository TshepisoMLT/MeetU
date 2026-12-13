import type { ColorSchemeName } from 'react-native';

import { dimensions } from './tokens/dimensions';
import { elevation } from './tokens/elevation';
import { radius } from './tokens/radius';
import { spacing } from './tokens/spacing';
import { typography } from './tokens/typography';
import type { ResolvedTheme, Theme, ThemeColors, ThemePreference } from './types';

export const THEME_PREFERENCE_STORAGE_KEY = 'meetu.theme-preference';

const THEME_PREFERENCES: readonly ThemePreference[] = ['system', 'light', 'dark'];

export function isThemePreference(value: unknown): value is ThemePreference {
  return typeof value === 'string' && THEME_PREFERENCES.some((preference) => preference === value);
}

export function resolveTheme(
  preference: ThemePreference,
  systemScheme: ColorSchemeName | null
): ResolvedTheme {
  if (preference === 'system') {
    return systemScheme === 'light' ? 'light' : 'dark';
  }

  return preference;
}

export function createTheme(mode: ResolvedTheme, colors: ThemeColors): Theme {
  return {
    mode,
    colors,
    typography,
    spacing,
    radius,
    dimensions,
    elevation,
  };
}
