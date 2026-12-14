import { Heart, Share2, Users } from 'lucide-react-native';
import { Pressable, Text, View } from 'react-native';

import { dimensions, typography, useTheme } from '@/theme';
import { StoryReplyInput } from './story-reply-input';

type StoryControlsProps = {
  liked: boolean;
  likeCount: number;
  canViewLikers: boolean;
  onLike: () => void;
  onShare: () => void;
  onViewLikers: () => void;
  onReply: (text: string) => Promise<void>;
};

export function StoryControls({
  liked,
  likeCount,
  canViewLikers,
  onLike,
  onShare,
  onViewLikers,
  onReply,
}: StoryControlsProps) {
  const { theme } = useTheme();
  return (
    <View className="flex-row items-center px-4 pb-2 pt-3" style={{ gap: theme.spacing.two }}>
      <StoryReplyInput onSubmit={onReply} />
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={liked ? 'Unlike story' : 'Like story'}
        accessibilityState={{ selected: liked }}
        className="h-12 w-12 items-center justify-center"
        onPress={onLike}>
        <Heart size={dimensions.iconXl} color={theme.colors.overlayText} fill={liked ? theme.colors.overlayText : 'none'} />
      </Pressable>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Share story"
        className="h-12 w-12 items-center justify-center"
        onPress={onShare}>
        <Share2 size={dimensions.iconXl} color={theme.colors.overlayText} />
      </Pressable>
      {canViewLikers ? (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={`View ${likeCount} story likes`}
          className="h-12 min-w-11 items-center justify-center"
          onPress={onViewLikers}>
          <Users size={dimensions.iconLg} color={theme.colors.overlayText} />
          <Text style={{ color: theme.colors.overlayText, fontFamily: typography.fontFamily.medium, fontSize: typography.fontSize.caption }}>{likeCount}</Text>
        </Pressable>
      ) : null}
    </View>
  );
}
