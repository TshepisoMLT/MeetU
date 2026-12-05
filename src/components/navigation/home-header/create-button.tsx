import { router } from 'expo-router';
import { Plus } from 'lucide-react-native';
import { Pressable, StyleSheet } from 'react-native';

import { dimensions, radius, useTheme } from '@/theme';

export function CreateButton() {
  const { theme } = useTheme();
  const { colors } = theme;

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel="Create post"
      onPress={() => router.push('/create')}
      style={({ pressed }) => [
        styles.button,
        { backgroundColor: colors.surfaceElevated, opacity: pressed ? 0.7 : 1 },
      ]}>
      <Plus size={dimensions.headerIcon} color={colors.textPrimary} strokeWidth={2} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    width: dimensions.createButton,
    height: dimensions.createButton,
    borderRadius: radius.full,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
