import { useState } from 'react';
import { ActivityIndicator, Pressable, Text, View } from 'react-native';
import { Image } from 'expo-image';
import { ImageOff } from 'lucide-react-native';

import { dimensions, typography, useTheme } from '@/theme';
import type { PostImage } from '@/features/feed/types';

type ImageGridItemProps = {
  image: PostImage;
  onPress: () => void;
  aspectRatio?: number;
  fill?: boolean;
  overlayCount?: number;
};

export function ImageGridItem({ image, onPress, aspectRatio = 1, fill = false, overlayCount }: ImageGridItemProps) {
  const { theme } = useTheme();
  const [failed, setFailed] = useState(false);
  const [loading, setLoading] = useState(true);

  return (
    <Pressable
      accessibilityRole="imagebutton"
      accessibilityLabel={overlayCount ? `View gallery, ${overlayCount} more images` : image.accessibilityLabel ?? 'Open image gallery'}
      onPress={onPress}
      className="w-full overflow-hidden"
      style={{
        width: '100%',
        height: fill ? '100%' : undefined,
        aspectRatio: fill ? undefined : aspectRatio,
        backgroundColor: theme.colors.surfaceElevated,
      }}>
      {failed ? (
        <View className="flex-1 items-center justify-center">
          <ImageOff size={dimensions.iconXl} color={theme.colors.icon} />
        </View>
      ) : (
        <Image
          source={{ uri: image.uri }}
          contentFit="cover"
          transition={150}
          onLoad={() => setLoading(false)}
          onError={() => { setLoading(false); setFailed(true); }}
          style={{ width: '100%', height: '100%' }}
        />
      )}
      {loading && !failed && (
        <View pointerEvents="none" className="absolute inset-0 items-center justify-center">
          <ActivityIndicator color={theme.colors.icon} />
        </View>
      )}
      {overlayCount !== undefined && (
        <View pointerEvents="none" className="absolute inset-0 items-center justify-center" style={{ backgroundColor: theme.colors.scrim }}>
          <Text style={{ color: theme.colors.surface, fontFamily: typography.fontFamily.semibold, fontSize: typography.fontSize.heading }}>
            +{overlayCount}
          </Text>
        </View>
      )}
    </Pressable>
  );
}
