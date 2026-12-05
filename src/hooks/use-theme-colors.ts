import { useColorScheme } from 'react-native';

import { Colors } from '@/constants/theme';

export function useThemeColors() {
  return Colors[useColorScheme() === 'light' ? 'light' : 'dark'];
}
