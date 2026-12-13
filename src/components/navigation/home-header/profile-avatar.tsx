import { router } from 'expo-router';
import { User } from 'lucide-react-native';
import { useState } from 'react';
import { Image, Pressable } from 'react-native';

import { dimensions, useTheme } from '@/theme';

type ProfileAvatarProps = {
  imageUri?: string | null;
};

export function ProfileAvatar({ imageUri }: ProfileAvatarProps) {
  const { theme } = useTheme();
  const [hasImageError, setHasImageError] = useState(false);
  const [focused, setFocused] = useState(false);
  const visibleImageUri = imageUri && !hasImageError ? imageUri : null;

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel="Open your profile"
      accessibilityHint="Opens your profile page"
      hitSlop={8}
      onFocus={() => setFocused(true)}
      onBlur={() => setFocused(false)}
      onPress={() => router.push('/profile')}
      className="items-center justify-center overflow-hidden rounded-full"
      style={({ pressed }) => ({
        width: dimensions.avatarHeader,
        height: dimensions.avatarHeader,
        borderRadius: dimensions.avatarHeader / 2,
        backgroundColor: theme.colors.surfaceElevated,
        opacity: pressed ? 0.78 : 1,
        borderWidth: focused ? 2 : 0,
        borderColor: theme.colors.textSecondary,
      })}>
      {visibleImageUri ? (
        <Image
          source={{ uri: visibleImageUri }}
          accessibilityIgnoresInvertColors
          resizeMode="cover"
          onError={() => setHasImageError(true)}
          style={{ width: dimensions.avatarHeader, height: dimensions.avatarHeader }}
        />
      ) : (
        <User size={dimensions.iconMd} color={theme.colors.icon} strokeWidth={2} />
      )}
    </Pressable>
  );
}
