import { Text, View } from 'react-native';

import { dimensions, typography, useTheme } from '@/theme';
import type { PostLike } from '@/features/feed/types';

import { PostAvatar } from './post-avatar';

type LikesSummaryProps = {
  likes: PostLike[];
  totalLikes: number;
};

export function LikesSummary({ likes, totalLikes }: LikesSummaryProps) {
  const { theme } = useTheme();
  if (totalLikes <= 0) return null;
  const visibleLikes = likes.slice(0, 3);
  const lead = visibleLikes[0]?.username ?? 'Someone';
  const others = Math.max(0, totalLikes - 1);

  return (
    <View className="flex-row items-center px-4 py-3" style={{ gap: theme.spacing.three }}>
      <View className="flex-row items-center">
        {visibleLikes.map((like, index) => (
          <View key={like.id} style={{ marginLeft: index === 0 ? 0 : -theme.spacing.two, zIndex: visibleLikes.length - index }}>
            <View style={{ borderWidth: 2, borderColor: theme.colors.surface, borderRadius: dimensions.avatarSm }}>
              <PostAvatar uri={like.avatarUrl} name={like.username} size={dimensions.avatarSm + 2} />
            </View>
          </View>
        ))}
      </View>
      <Text className="flex-1" numberOfLines={2} style={{ color: theme.colors.textPrimary, fontFamily: typography.fontFamily.regular, fontSize: typography.fontSize.body, lineHeight: typography.lineHeight.body }}>
        Liked by <Text style={{ fontFamily: typography.fontFamily.semibold }}>{lead}</Text>
        {others > 0 ? ` and ${others.toLocaleString()} others` : ''}
      </Text>
    </View>
  );
}
