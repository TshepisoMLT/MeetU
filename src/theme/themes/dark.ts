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
  storyUnseenRing: palette.gray100,\n  presenceOnline: '#45B96B',\n  notificationIndicator: '#E35A61',
};

export const darkTheme = createTheme('dark', colors);
