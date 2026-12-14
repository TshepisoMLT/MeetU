import { View } from 'react-native';

import { spacing, useTheme } from '@/theme';

type StoryProgressProps = {
  itemIds: string[];
  currentIndex: number;
  progress: number;
};

export function StoryProgress({ itemIds, currentIndex, progress }: StoryProgressProps) {
  const { theme } = useTheme();
  return (
    <View
      className="flex-row"
      style={{ gap: spacing.one }}
      accessibilityRole="progressbar"
      accessibilityLabel={`Story ${currentIndex + 1} of ${itemIds.length}`}
      accessibilityValue={{ min: 0, max: itemIds.length, now: currentIndex + progress }}>
      {itemIds.map((itemId, index) => {
        const fill = index < currentIndex ? 1 : index === currentIndex ? progress : 0;
        return (
          <View key={itemId} className="h-1 flex-1 overflow-hidden rounded-full" style={{ backgroundColor: theme.colors.overlayTrack }}>
            <View className="h-full rounded-full" style={{ width: `${Math.max(0, Math.min(1, fill)) * 100}%`, backgroundColor: theme.colors.overlayText }} />
          </View>
        );
      })}
    </View>
  );
}
