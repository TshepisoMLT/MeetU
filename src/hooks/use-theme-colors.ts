import { useColorScheme } from 'react-native';

import { Colors } from '@/theme/theme';

export function useThemeColors() {
  return Colors[useColorScheme() === 'light' ? 'light' : 'dark'];
}
