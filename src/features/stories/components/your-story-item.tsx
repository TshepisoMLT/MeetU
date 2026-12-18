import { Pressable, Text } from 'react-native';

import { PostAvatar } from '@/features/feed/components/post';
import { dimensions, typography, useTheme } from '@/theme';
import type { StoryPreview } from '../types';
import { StoryRing } from './story-ring';

type YourStoryItemProps = {
  story: StoryPreview;
  onPress?: () => void;
};

export function YourStoryItem({ story, onPress }: YourStoryItemProps) {
  const { theme } = useTheme();
  const isUnavailable = !onPress;

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`Your Story, ${story.hasUnseen ? 'unseen' : 'viewed'}${isUnavailable ? ', viewer unavailable' : ''}`}
      accessibilityState={{ disabled: isUnavailable }}
      disabled={isUnavailable}
      onPress={onPress}
      className="min-h-11 w-[76px] items-center justify-center rounded-xl active:opacity-70">
      <StoryRing unseen={story.hasUnseen}>
        <PostAvatar uri={story.author.avatarUrl} name={story.author.displayName} size={dimensions.avatarLg} />
      </StoryRing>
      <Text
        numberOfLines={1}
        className="mt-1 w-full text-center"
        style={{ color: theme.colors.textPrimary, fontFamily: typography.fontFamily.medium, fontSize: typography.fontSize.caption }}>
        Your Story
      </Text>
    </Pressable>
  );
}
