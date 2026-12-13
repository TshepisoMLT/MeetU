import { Bookmark, Heart, MessageCircle, Repeat2, Share2 } from 'lucide-react-native';
import { Pressable, Text, View } from 'react-native';

import { dimensions, typography, useTheme } from '@/theme';

type PostActionsProps = {
  likeCount: number;
  repostCount: number;
  commentCount: number;
  liked: boolean;
  reposted: boolean;
  bookmarked: boolean;
  onLike: () => void;
  onRepost: () => void;
  onComment: () => void;
  onBookmark: () => void;
  onShare: () => void;
};

function ActionButton({
  label,
  count,
  active,
  onPress,
  children,
}: {
  label: string;
  count?: number;
  active?: boolean;
  onPress: () => void;
  children: React.ReactNode;
}) {
  const { theme } = useTheme();
  const color = active ? theme.colors.textPrimary : theme.colors.icon;
  return (
    <Pressable
      className="min-h-11 flex-row items-center justify-center"
      style={{ gap: theme.spacing.two }}
      accessibilityRole="button"
      accessibilityLabel={count === undefined ? label : `${label}, ${count}`}
      accessibilityState={{ selected: Boolean(active) }}
      hitSlop={5}
      onPress={onPress}>
      {children}
      {count !== undefined && (
        <Text style={{ color: theme.colors.textPrimary, fontFamily: typography.fontFamily.medium, fontSize: typography.fontSize.body }}>
          {count.toLocaleString()}
        </Text>
      )}
    </Pressable>
  );
}

export function PostActions(props: PostActionsProps) {
  const { theme } = useTheme();
  return (
    <View className="flex-row items-center justify-between px-4 py-3">
      <View className="flex-row items-center" style={{ gap: theme.spacing.four }}>
        <ActionButton label={props.liked ? 'Unlike post' : 'Like post'} count={props.likeCount} active={props.liked} onPress={props.onLike}>
          <Heart size={dimensions.iconXl} color={props.liked ? theme.colors.textPrimary : theme.colors.icon} fill={props.liked ? theme.colors.textPrimary : 'none'} strokeWidth={2} />
        </ActionButton>
        <ActionButton label={props.reposted ? 'Undo repost' : 'Repost'} count={props.repostCount} active={props.reposted} onPress={props.onRepost}>
          <Repeat2 size={dimensions.iconXl} color={props.reposted ? theme.colors.textPrimary : theme.colors.icon} strokeWidth={2} />
        </ActionButton>
        <ActionButton label="Comments" count={props.commentCount} onPress={props.onComment}>
          <MessageCircle size={dimensions.iconXl} color={theme.colors.icon} strokeWidth={2} />
        </ActionButton>
        <ActionButton label={props.bookmarked ? 'Remove bookmark' : 'Bookmark'} active={props.bookmarked} onPress={props.onBookmark}>
          <Bookmark size={dimensions.iconXl} color={props.bookmarked ? theme.colors.textPrimary : theme.colors.icon} fill={props.bookmarked ? theme.colors.textPrimary : 'none'} strokeWidth={2} />
        </ActionButton>
      </View>
      <ActionButton label="Share post" onPress={props.onShare}>
        <Share2 size={dimensions.iconXl} color={theme.colors.icon} strokeWidth={2} />
      </ActionButton>
    </View>
  );
}
