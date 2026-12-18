import { Plus } from 'lucide-react-native';
import { Pressable, Text, View } from 'react-native';

import { PostAvatar } from '@/features/feed/components/post';
import { dimensions, typography, useTheme } from '@/theme';
import type { User } from '@/types/models';
import { StoryRing } from './story-ring';

type AddStoryItemProps = {
  currentUser: User;
  onPress: () => void;
};

export function AddStoryItem({ currentUser, onPress }: AddStoryItemProps) {
  const { theme } = useTheme();

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel="Add to your story"
      accessibilityHint="Opens story creation options"
      onPress={onPress}
      className="min-h-11 w-[76px] items-center justify-center rounded-xl active:opacity-70">
      <StoryRing unseen={false}>
        <PostAvatar uri={currentUser.avatarUrl} name={currentUser.displayName} size={dimensions.avatarLg} />
      </StoryRing>
      <View
        className="absolute right-[5px] top-[48px] h-6 w-6 items-center justify-center rounded-full"
        style={{ backgroundColor: theme.colors.textPrimary, borderWidth: 2, borderColor: theme.colors.background }}>
        <Plus size={14} color={theme.colors.surface} strokeWidth={2.5} />
      </View>
      <Text
        numberOfLines={1}
        className="mt-1 w-full text-center"
        style={{ color: theme.colors.textPrimary, fontFamily: typography.fontFamily.medium, fontSize: typography.fontSize.caption }}>
        Add Story
      </Text>
    </Pressable>
  );
}
