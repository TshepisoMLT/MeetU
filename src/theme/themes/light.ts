import { palette } from '../tokens/colors';
import { createTheme } from '../theme-utils';
import type { ThemeColors } from '../types';

const colors: ThemeColors = {
  background: palette.gray100,
  surface: palette.white,
  surfaceElevated: palette.gray50,
  textPrimary: palette.gray950,
  textSecondary: palette.gray600,
  textMuted: palette.gray400,
  border: palette.gray200,
  divider: palette.gray150,
  icon: palette.gray800,
  disabled: palette.gray300,
  input: palette.gray50,
  navigation: palette.white,
  scrim: 'rgba(0, 0, 0, 0.58)',
  overlayText: palette.white,
  overlayTextMuted: 'rgba(255, 255, 255, 0.78)',
  overlaySurface: 'rgba(255, 255, 255, 0.16)',
  overlayBorder: 'rgba(255, 255, 255, 0.38)',
  overlayTrack: 'rgba(255, 255, 255, 0.38)',
  storyUnseenRing: palette.gray950,
};

export const lightTheme = createTheme('light', colors);
