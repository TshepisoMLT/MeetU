import { router } from 'expo-router';
import { User } from 'lucide-react-native';
import { useState } from 'react';
import { Image, Pressable, StyleSheet } from 'react-native';

import { dimensions, radius, useTheme } from '@/theme';

type ProfileAvatarProps = {
  imageUri?: string | null;
};

export function ProfileAvatar({ imageUri }: ProfileAvatarProps) {
  const { theme } = useTheme();
  const { colors } = theme;
  const [hasImageError, setHasImageError] = useState(false);
  const visibleImageUri = imageUri && !hasImageError ? imageUri : null;

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel="Open your profile"
      onPress={() => router.push('/profile')}
      style={({ pressed }) => [
        styles.avatar,
        { backgroundColor: colors.surfaceElevated, opacity: pressed ? 0.7 : 1 },
      ]}>
      {visibleImageUri ? (
        <Image
          source={{ uri: visibleImageUri }}
          style={styles.image}
          onError={() => setHasImageError(true)}
        />
      ) : (
        <User size={dimensions.iconMd} color={colors.icon} strokeWidth={2} />
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  avatar: {
    width: dimensions.avatarHeader,
    height: dimensions.avatarHeader,
    borderRadius: radius.full,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  image: {
    width: dimensions.avatarHeader,
    height: dimensions.avatarHeader,
  },
});
