import { palette } from '../tokens/colors';
import { createTheme } from '../theme-utils';
import type { ThemeColors } from '../types';

const colors: ThemeColors = {
  background: palette.gray950,
  surface: palette.gray900,
  surfaceElevated: palette.gray800,
  textPrimary: palette.white,
  textSecondary: palette.gray350,
  textMuted: palette.gray500,
  border: palette.gray700,
  divider: palette.gray800,
  icon: palette.gray100,
  disabled: palette.gray600,
  input: palette.gray850,
  navigation: palette.gray950,
  scrim: 'rgba(0, 0, 0, 0.68)',
  overlayText: palette.white,
  overlayTextMuted: 'rgba(255, 255, 255, 0.78)',
  overlaySurface: 'rgba(255, 255, 255, 0.16)',
  overlayBorder: 'rgba(255, 255, 255, 0.38)',
  overlayTrack: 'rgba(255, 255, 255, 0.38)',
  storyUnseenRing: palette.gray100,
};

export const darkTheme = createTheme('dark', colors);
