import { View } from 'react-native';

import { spacing } from '@/theme';
import type { PostImage } from '@/features/feed/types';

import { ImageGridItem } from './image-grid-item';

type ImageGridProps = {
  images: PostImage[];
  onImagePress: (index: number) => void;
};

export function getAdditionalImageCount(totalImages: number) {
  return Math.max(0, totalImages - 3);
}

export function ImageGrid({ images, onImagePress }: ImageGridProps) {
  const visibleImages = images.slice(0, 3);
  if (visibleImages.length === 0) return null;

  if (visibleImages.length === 1) {
    const image = visibleImages[0];
    const aspectRatio = image.width && image.height
      ? Math.min(1.5, Math.max(0.72, image.width / image.height))
      : 1;

    return (
      <View className="w-full overflow-hidden">
        <ImageGridItem image={image} aspectRatio={aspectRatio} onPress={() => onImagePress(0)} />
      </View>
    );
  }

  if (visibleImages.length === 2) {
    return (
      <View className="w-full flex-row" style={{ gap: spacing.one }}>
        {visibleImages.map((image, index) => (
          <View key={image.id} className="min-w-0 flex-1 overflow-hidden" style={{ aspectRatio: 1 }}>
            <ImageGridItem image={image} fill onPress={() => onImagePress(index)} />
          </View>
        ))}
      </View>
    );
  }

  const additionalCount = getAdditionalImageCount(images.length);
  return (
    <View className="w-full flex-row overflow-hidden" style={{ aspectRatio: 1, gap: spacing.one }}>
      <View className="h-full flex-1 overflow-hidden">
        <ImageGridItem image={visibleImages[0]} fill onPress={() => onImagePress(0)} />
      </View>
      <View className="h-full flex-1" style={{ gap: spacing.one }}>
        <View className="min-h-0 flex-1 overflow-hidden">
          <ImageGridItem image={visibleImages[1]} fill onPress={() => onImagePress(1)} />
        </View>
        <View className="min-h-0 flex-1 overflow-hidden">
          <ImageGridItem
            image={visibleImages[2]}
            fill
            onPress={() => onImagePress(2)}
            overlayCount={additionalCount > 0 ? additionalCount : undefined}
          />
        </View>
      </View>
    </View>
  );
}
