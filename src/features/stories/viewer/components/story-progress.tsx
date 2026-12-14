import { View } from 'react-native';

import { spacing, useTheme } from '@/theme';

type StoryProgressProps = {
  itemCount: number;
  currentIndex: number;
  progress: number;
};

export function StoryProgress({ itemCount, currentIndex, progress }: StoryProgressProps) {
  const { theme } = useTheme();
  return (
    <View
      className="flex-row"
      style={{ gap: spacing.one }}
      accessibilityRole="progressbar"
      accessibilityLabel={`Story ${currentIndex + 1} of ${itemCount}`}
      accessibilityValue={{ min: 0, max: itemCount, now: currentIndex + progress }}>
      {Array.from({ length: itemCount }, (_, index) => {
        const fill = index < currentIndex ? 1 : index === currentIndex ? progress : 0;
        return (
          <View key={index} className="h-1 flex-1 overflow-hidden rounded-full" style={{ backgroundColor: 'rgba(255,255,255,0.38)' }}>
            <View className="h-full rounded-full" style={{ width: `${Math.max(0, Math.min(1, fill)) * 100}%`, backgroundColor: theme.colors.surface }} />
          </View>
        );
      })}
    </View>
  );
}
