import { useState } from 'react';
import { Alert, Pressable, Text, View } from 'react-native';
import { MoreHorizontal, Pause, Play, Volume2, VolumeX, X } from 'lucide-react-native';

import { PostAvatar } from '@/components/post/post-avatar';
import { dimensions, typography, useTheme } from '@/theme';
import type { StoryViewerEntry } from '../types';

type StoryHeaderProps = {
  entry: StoryViewerEntry;
  publishedAt: string;
  isPaused: boolean;
  isVideo: boolean;
  isMuted: boolean;
  onTogglePause: () => void;
  onToggleMute: () => void;
  onClose: () => void;
};

function formatPublishedTime(value: string) {
  const published = Date.parse(value);
  if (!Number.isFinite(published)) return 'Recently';
  const minutes = Math.max(0, Math.floor((Date.now() - published) / 60_000));
  if (minutes < 1) return 'Just now';
  if (minutes < 60) return `${minutes}m`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}h`;
  return '1d';
}

export function StoryHeader({
  entry,
  publishedAt,
  isPaused,
  isVideo,
  isMuted,
  onTogglePause,
  onToggleMute,
  onClose,
}: StoryHeaderProps) {
  const { theme } = useTheme();
  const [showMenu, setShowMenu] = useState(false);
  const isOwner = entry.sequence.userId === 'current-user';

  const showUnavailableMenu = () => {
    setShowMenu(false);
    Alert.alert(
      'Story options unavailable',
      isOwner
        ? 'Story insights and management actions will be available when story services are connected.'
        : 'Report and mute actions will be available when moderation and social-graph services are connected.',
    );
  };

  return (
    <View className="flex-row items-center px-4 pb-2 pt-2">
      <PostAvatar uri={entry.author.avatarUrl} name={entry.author.displayName} size={dimensions.avatarMd} />
      <View className="ml-3 flex-1">
        <Text numberOfLines={1} style={{ color: '#FFFFFF', fontFamily: typography.fontFamily.semibold, fontSize: typography.fontSize.body }}>
          {entry.author.displayName}
        </Text>
        <Text style={{ color: 'rgba(255,255,255,0.78)', fontFamily: typography.fontFamily.regular, fontSize: typography.fontSize.caption }}>
          {formatPublishedTime(publishedAt)}
        </Text>
      </View>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={isPaused ? 'Resume story playback' : 'Pause story playback'}
        className="h-11 w-11 items-center justify-center"
        onPress={onTogglePause}>
        {isPaused ? <Play size={dimensions.iconLg} color="#FFFFFF" /> : <Pause size={dimensions.iconLg} color="#FFFFFF" />}
      </Pressable>
      {isVideo ? (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={isMuted ? 'Unmute story video' : 'Mute story video'}
          accessibilityState={{ selected: !isMuted }}
          className="h-11 w-11 items-center justify-center"
          onPress={onToggleMute}>
          {isMuted ? <VolumeX size={dimensions.iconLg} color="#FFFFFF" /> : <Volume2 size={dimensions.iconLg} color="#FFFFFF" />}
        </Pressable>
      ) : null}
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Story options"
        className="h-11 w-10 items-center justify-center"
        onPress={showUnavailableMenu}>
        <MoreHorizontal size={dimensions.iconLg} color="#FFFFFF" />
      </Pressable>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Close story viewer"
        className="h-11 w-10 items-center justify-center"
        onPress={onClose}>
        <X size={dimensions.iconLg} color="#FFFFFF" />
      </Pressable>
      {showMenu ? null : null}
    </View>
  );
}
