import { VolumeX } from 'lucide-react-native';
import { Pressable, Text, View } from 'react-native';

import { PostAvatar } from '@/features/feed/components/post';
import { dimensions, typography, useTheme } from '@/theme';
import type { StoryPreview } from '../types';
import { StoryRing } from './story-ring';

type StoryItemProps = {
  story: StoryPreview;
  onPress?: () => void;
};

export function StoryItem({ story, onPress }: StoryItemProps) {
  const { theme } = useTheme();
  const isUnavailable = !onPress;
  const status = [
    story.hasUnseen ? 'unseen' : 'viewed',
    story.isMuted ? 'muted' : null,
  ].filter(Boolean).join(', ');

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`${story.author.displayName}'s story, ${status}${isUnavailable ? ', viewer unavailable' : ''}`}
      accessibilityState={{ disabled: isUnavailable }}
      disabled={isUnavailable}
      onPress={onPress}
      className="min-h-11 w-[76px] items-center justify-center rounded-xl active:opacity-70">
      <StoryRing unseen={story.hasUnseen}>
        <PostAvatar uri={story.author.avatarUrl} name={story.author.displayName} size={dimensions.avatarLg} />
      </StoryRing>
      {story.isMuted ? (
        <View
          className="absolute right-[3px] top-[45px] h-5 w-5 items-center justify-center rounded-full"
          style={{ backgroundColor: theme.colors.surface, borderWidth: 1, borderColor: theme.colors.border }}>
          <VolumeX size={12} color={theme.colors.textSecondary} />
        </View>
      ) : null}
      <Text
        numberOfLines={1}
        ellipsizeMode="tail"
        className="mt-1 w-full text-center"
        style={{ color: theme.colors.textSecondary, fontFamily: typography.fontFamily.medium, fontSize: typography.fontSize.caption }}>
        {story.author.displayName}
      </Text>
    </Pressable>
  );
}
