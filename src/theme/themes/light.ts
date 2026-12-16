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
  storyUnseenRing: palette.gray950,\n  presenceOnline: '#2F9E58',\n  notificationIndicator: '#D9363E',
};

export const lightTheme = createTheme('light', colors);
