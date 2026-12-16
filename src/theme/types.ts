import type { dimensions } from './tokens/dimensions';
import type { elevation } from './tokens/elevation';
import type { radius } from './tokens/radius';
import type { spacing } from './tokens/spacing';
import type { typography } from './tokens/typography';

export type ThemePreference = 'system' | 'light' | 'dark';
export type ResolvedTheme = 'light' | 'dark';

export type ThemeColors = {
  background: string;
  surface: string;
  surfaceElevated: string;
  textPrimary: string;
  textSecondary: string;
  textMuted: string;
  border: string;
  divider: string;
  icon: string;
  disabled: string;
  input: string;
  navigation: string;
  scrim: string;
  storyUnseenRing: string;\n  presenceOnline: string;\n  notificationIndicator: string;
};

export type Theme = {
  mode: ResolvedTheme;
  colors: ThemeColors;
  typography: typeof typography;
  spacing: typeof spacing;
  radius: typeof radius;
  dimensions: typeof dimensions;
  elevation: typeof elevation;
};
