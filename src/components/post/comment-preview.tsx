import { Heart } from 'lucide-react-native';
import { Pressable, Text, View } from 'react-native';
import { router } from 'expo-router';

import { dimensions, typography, useTheme } from '@/theme';
import type { PostComment } from '@/features/feed/types';

import { PostAvatar } from './post-avatar';

type CommentPreviewProps = {
  comment: PostComment | null;
  onLike: () => void;
  onViewAll: () => void;
  totalComments: number;
};

export function CommentPreview({ comment, onLike, onViewAll, totalComments }: CommentPreviewProps) {
  const { theme } = useTheme();
  return (
    <View className="px-4 pb-4">
      <Pressable
        className="min-h-11 flex-row items-center"
        accessibilityRole="button"
        accessibilityLabel={`View all ${totalComments} comments`}
        onPress={onViewAll}>
        <Text style={{ color: theme.colors.textSecondary, fontFamily: typography.fontFamily.medium, fontSize: typography.fontSize.body }}>
          View all {totalComments.toLocaleString()} comments
        </Text>
        <Text style={{ color: theme.colors.textSecondary, fontSize: typography.fontSize.heading, marginLeft: theme.spacing.two }}>›</Text>
      </Pressable>
      {comment && (
        <View className="mt-3 flex-row items-start" style={{ gap: theme.spacing.three }}>
          <PostAvatar uri={comment.author.avatarUrl} name={comment.author.displayName} size={dimensions.avatarLg} onPress={() => router.push('/profile')} />
          <View className="min-w-0 flex-1">
            <Text style={{ color: theme.colors.textPrimary, fontSize: typography.fontSize.body, lineHeight: typography.lineHeight.body }}>
              <Text style={{ fontFamily: typography.fontFamily.semibold }}>{comment.author.username}</Text>
              {'  '}{comment.text}
            </Text>
            <Text className="mt-1" style={{ color: theme.colors.textSecondary, fontFamily: typography.fontFamily.regular, fontSize: typography.fontSize.caption }}>
              {comment.createdAt}
            </Text>
          </View>
          <Pressable
            className="h-11 w-11 items-center justify-center"
            accessibilityRole="button"
            accessibilityLabel={comment.likedByCurrentUser ? 'Unlike comment' : 'Like comment'}
            accessibilityState={{ selected: Boolean(comment.likedByCurrentUser) }}
            onPress={onLike}>
            <Heart size={dimensions.iconXl} color={comment.likedByCurrentUser ? theme.colors.textPrimary : theme.colors.icon} fill={comment.likedByCurrentUser ? theme.colors.textPrimary : 'none'} />
          </Pressable>
        </View>
      )}
    </View>
  );
}
