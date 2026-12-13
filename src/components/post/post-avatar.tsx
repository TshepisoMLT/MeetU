import { useState } from 'react';
import { Image, Pressable, Text, View } from 'react-native';
import { UserRound } from 'lucide-react-native';

import { dimensions, typography, useTheme } from '@/theme';

type PostAvatarProps = {
  uri?: string | null;
  name: string;
  size?: number;
  onPress?: () => void;
  accessibilityLabel?: string;
};

export function PostAvatar({
  uri,
  name,
  size = dimensions.avatarMd,
  onPress,
  accessibilityLabel,
}: PostAvatarProps) {
  const { theme } = useTheme();
  const [imageFailed, setImageFailed] = useState(false);
  const avatar = (
    <View
      className="items-center justify-center overflow-hidden rounded-full"
      style={{ width: size, height: size, backgroundColor: theme.colors.surfaceElevated }}>
      {uri && !imageFailed ? (
        <Image
          source={{ uri }}
          onError={() => setImageFailed(true)}
          resizeMode="cover"
          style={{ width: size, height: size }}
          accessibilityIgnoresInvertColors
        />
      ) : name ? (
        <Text style={{ color: theme.colors.textSecondary, fontFamily: typography.fontFamily.semibold, fontSize: size * 0.38 }}>
          {name.slice(0, 1).toUpperCase()}
        </Text>
      ) : (
        <UserRound size={size * 0.48} color={theme.colors.icon} />
      )}
    </View>
  );

  if (!onPress) return avatar;

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel ?? `Open ${name}'s profile`}
      hitSlop={6}
      onPress={onPress}>
      {avatar}
    </Pressable>
  );
}
