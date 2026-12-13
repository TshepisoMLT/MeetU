import { router } from 'expo-router';
import { MoreHorizontal } from 'lucide-react-native';
import { Pressable, Text, View } from 'react-native';

import { dimensions, typography, useTheme } from '@/theme';
import type { User } from '@/types/models';

import { PostAvatar } from './post-avatar';

type PostHeaderProps = {
  author: User;
  createdAt: string;
  onMenuPress?: () => void;
};

function formatPostTime(value: string) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  const elapsed = Math.max(0, Date.now() - date.getTime());
  const minutes = Math.floor(elapsed / 60_000);
  if (minutes < 1) return 'Just now';
  if (minutes < 60) return `${minutes}m ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  return days < 7 ? `${days}d ago` : date.toLocaleDateString();
}

export function PostHeader({ author, createdAt, onMenuPress }: PostHeaderProps) {
  const { theme } = useTheme();
  const openProfile = () => router.push('/profile');

  return (
    <View className="flex-row items-center justify-between px-4 pt-4">
      <View className="min-w-0 flex-1 flex-row items-center" style={{ gap: theme.spacing.three }}>
        <PostAvatar
          uri={author.avatarUrl}
          name={author.displayName}
          size={dimensions.avatarHeader + 12}
          onPress={openProfile}
        />
        <Pressable
          className="min-w-0 flex-1"
          accessibilityRole="button"
          accessibilityLabel={`Open ${author.displayName}'s profile`}
          onPress={openProfile}>
          <Text numberOfLines={1} style={{ color: theme.colors.textPrimary, fontFamily: typography.fontFamily.semibold, fontSize: typography.fontSize.title, lineHeight: typography.lineHeight.title }}>
            {author.displayName}
          </Text>
          <Text numberOfLines={1} style={{ color: theme.colors.textSecondary, fontFamily: typography.fontFamily.regular, fontSize: typography.fontSize.body }}>
            @{author.username} · {formatPostTime(createdAt)}
          </Text>
        </Pressable>
      </View>
      <Pressable
        className="ml-2 h-11 w-11 items-center justify-center rounded-full"
        accessibilityRole="button"
        accessibilityLabel="Post options"
        hitSlop={4}
        onPress={onMenuPress}>
        <MoreHorizontal size={dimensions.iconXl} color={theme.colors.icon} />
      </Pressable>
    </View>
  );
}
