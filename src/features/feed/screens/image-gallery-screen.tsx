import { useMemo, useState } from 'react';
import { ActivityIndicator, FlatList, Pressable, Text, View, useWindowDimensions, type NativeScrollEvent, type NativeSyntheticEvent } from 'react-native';
import { Image } from 'expo-image';
import { router, useLocalSearchParams } from 'expo-router';
import { ImageOff, X } from 'lucide-react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';

import type { PostImage } from '@/features/feed/types';
import { dimensions, typography, useTheme } from '@/theme';

function parseImages(value?: string): PostImage[] {
  if (!value) return [];
  try {
    const parsed: unknown = JSON.parse(value);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter((item): item is PostImage =>
      typeof item === 'object' &&
      item !== null &&
      typeof (item as PostImage).id === 'string' &&
      typeof (item as PostImage).uri === 'string'
    );
  } catch {
    return [];
  }
}

export default function ImageGalleryScreen() {
  const { images: imagesParam, index: indexParam } = useLocalSearchParams<{ images?: string; index?: string }>();
  const { theme } = useTheme();
  const insets = useSafeAreaInsets();
  const { width, height } = useWindowDimensions();
  const images = useMemo(() => parseImages(imagesParam), [imagesParam]);
  const requestedIndex = Number.parseInt(indexParam ?? '0', 10);
  const initialIndex = images.length > 0 && Number.isFinite(requestedIndex)
    ? Math.min(images.length - 1, Math.max(0, requestedIndex))
    : 0;
  const [currentIndex, setCurrentIndex] = useState(initialIndex);

  const handleScrollEnd = (event: NativeSyntheticEvent<NativeScrollEvent>) => {
    setCurrentIndex(Math.round(event.nativeEvent.contentOffset.x / width));
  };

  return (
    <View className="flex-1" style={{ backgroundColor: theme.colors.background }}>
      <StatusBar hidden />
      {images.length > 0 ? (
        <>
          <FlatList
            data={images}
            horizontal
            pagingEnabled
            initialScrollIndex={initialIndex}
            getItemLayout={(_, itemIndex) => ({ length: width, offset: width * itemIndex, index: itemIndex })}
            keyExtractor={(item) => item.id}
            onMomentumScrollEnd={handleScrollEnd}
            showsHorizontalScrollIndicator={false}
            renderItem={({ item }) => (
              <View className="items-center justify-center" style={{ width, height }}>
                <GalleryImage image={item} width={width} height={height * 0.82} />
              </View>
            )}
          />
          <View className="absolute left-0 right-0 flex-row items-center justify-between px-4" style={{ top: insets.top + 8 }}>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Close image gallery"
              hitSlop={8}
              onPress={() => router.back()}
              className="h-11 w-11 items-center justify-center rounded-full"
              style={{ backgroundColor: theme.colors.scrim }}>
              <X size={dimensions.iconLg} color={theme.colors.surface} />
            </Pressable>
            <View className="rounded-full px-3 py-2" style={{ backgroundColor: theme.colors.scrim }}>
              <GalleryCounter current={currentIndex + 1} total={images.length} color={theme.colors.surface} />
            </View>
          </View>
        </>
      ) : (
        <View className="flex-1 items-center justify-center px-6">
          <Text style={{ color: theme.colors.textPrimary, fontFamily: typography.fontFamily.semibold, fontSize: typography.fontSize.title }}>
            Images unavailable
          </Text>
          <Pressable onPress={() => router.back()} className="mt-4 min-h-11 justify-center">
            <Text style={{ color: theme.colors.textSecondary, fontFamily: typography.fontFamily.medium }}>Go back</Text>
          </Pressable>
        </View>
      )}
    </View>
  );
}

function GalleryImage({ image, width, height }: { image: PostImage; width: number; height: number }) {
  const { theme } = useTheme();
  const [failed, setFailed] = useState(false);
  const [loading, setLoading] = useState(true);
  return failed ? (
    <View className="items-center justify-center" style={{ width, height }}>
      <ImageOff size={dimensions.iconXl} color={theme.colors.icon} />
    </View>
  ) : (
    <View className="items-center justify-center" style={{ width, height }}>
      <Image
        source={{ uri: image.uri }}
        contentFit="contain"
        transition={150}
        onLoad={() => setLoading(false)}
        onError={() => { setLoading(false); setFailed(true); }}
        style={{ width, height }}
      />
      {loading && <ActivityIndicator className="absolute" color={theme.colors.icon} />}
    </View>
  );
}

function GalleryCounter({ current, total, color }: { current: number; total: number; color: string }) {
  const { theme } = useTheme();
  return (
    <Text style={{ color, fontFamily: theme.typography.fontFamily.medium, fontSize: theme.typography.fontSize.body }}>
      {current} / {total}
    </Text>
  );
}
