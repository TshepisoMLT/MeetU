import { router } from 'expo-router';
import { Plus } from 'lucide-react-native';
import { Pressable } from 'react-native';
import { useState } from 'react';

import { dimensions, useTheme } from '@/theme';

export function CreateButton() {
  const { theme } = useTheme();
  const [focused, setFocused] = useState(false);

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel="Create"
      accessibilityHint="Opens the content creation screen"
      hitSlop={8}
      onFocus={() => setFocused(true)}
      onBlur={() => setFocused(false)}
      onPress={() => router.push('/create')}
      className="items-center justify-center rounded-full"
      style={({ pressed }) => ({
        width: dimensions.createButton,
        height: dimensions.createButton,
        borderRadius: dimensions.createButton / 2,
        backgroundColor: theme.colors.textPrimary,
        opacity: pressed ? 0.78 : 1,
        borderWidth: focused ? 2 : 0,
        borderColor: theme.colors.textSecondary,
      })}>
      <Plus size={dimensions.headerIcon} color={theme.colors.surface} strokeWidth={2.5} />
    </Pressable>
  );
}
