import { useEvent } from 'expo';
import { Image } from 'expo-image';
import { useVideoPlayer, VideoView } from 'expo-video';
import { useEffect, useState } from 'react';
import { ActivityIndicator, Pressable, Text, View } from 'react-native';
import { RotateCcw } from 'lucide-react-native';

import { dimensions, typography, useTheme } from '@/theme';
import type { StoryItem } from '../../types';

type StoryMediaProps = {
  item: StoryItem;
  shouldPlay: boolean;
  isMuted: boolean;
  onVideoProgress: (progress: number) => void;
  onVideoComplete: () => void;
};

function ImageStory({ item }: { item: Extract<StoryItem, { type: 'image' }> }) {
  const { theme } = useTheme();
  const [isLoading, setIsLoading] = useState(true);
  const [hasError, setHasError] = useState(false);
  const [retryKey, setRetryKey] = useState(0);

  return (
    <View className="flex-1 items-center justify-center" style={{ backgroundColor: theme.colors.background }}>
      {hasError ? (
        <View className="items-center px-8">
          <Text className="mb-3 text-center" style={{ color: theme.colors.textPrimary, fontFamily: typography.fontFamily.medium }}>This story image is unavailable.</Text>
          <Pressable accessibilityRole="button" accessibilityLabel="Retry story image" className="min-h-11 flex-row items-center px-4" onPress={() => { setHasError(false); setIsLoading(true); setRetryKey((value) => value + 1); }}>
            <RotateCcw size={dimensions.iconMd} color={theme.colors.icon} />
            <Text className="ml-2" style={{ color: theme.colors.textPrimary }}>Retry</Text>
          </Pressable>
        </View>
      ) : (
        <>
          <Image
            key={retryKey}
            source={{ uri: item.uri }}
            contentFit="contain"
            transition={120}
            accessibilityLabel={item.alt}
            onLoad={() => setIsLoading(false)}
            onError={() => { setIsLoading(false); setHasError(true); }}
            style={{ width: '100%', height: '100%' }}
          />
          {isLoading ? <ActivityIndicator className="absolute" size="large" color={theme.colors.icon} /> : null}
        </>
      )}
    </View>
  );
}

function VideoStory({
  item,
  shouldPlay,
  isMuted,
  onVideoProgress,
  onVideoComplete,
}: {
  item: Extract<StoryItem, { type: 'video' }>;
  shouldPlay: boolean;
  isMuted: boolean;
  onVideoProgress: (progress: number) => void;
  onVideoComplete: () => void;
}) {
  const { theme } = useTheme();
  const player = useVideoPlayer(item.uri, (instance) => {
    instance.timeUpdateEventInterval = 0.1;
    instance.staysActiveInBackground = false;
    instance.muted = isMuted;
  });
  const { status, error } = useEvent(player, 'statusChange', { status: player.status });
  const timeUpdate = useEvent(player, 'timeUpdate');
  const sourceLoad = useEvent(player, 'sourceLoad');
  const duration = sourceLoad?.duration ?? player.duration;
  const currentTime = timeUpdate?.currentTime ?? player.currentTime;

  useEffect(() => {
    if (shouldPlay && status === 'readyToPlay') player.play();
    else player.pause();
  }, [player, shouldPlay, status]);

  useEffect(() => {
    // The viewer owns one keyed player at a time; useVideoPlayer releases it on unmount.
    const subscription = player.addListener('playToEnd', onVideoComplete);
    return () => subscription.remove();
  }, [onVideoComplete, player]);

  useEffect(() => {
    if (duration > 0) onVideoProgress(Math.min(1, Math.max(0, currentTime / duration)));
  }, [currentTime, duration, onVideoProgress]);

  useEffect(() => {
    // Keep mute state controlled by the viewer header.
    if (player.muted !== isMuted) {
      // expo-video exposes mute as an imperative player property.
      // eslint-disable-next-line react-hooks/immutability
      player.muted = isMuted;
    }
  }, [isMuted, player]);

  const retry = async () => {
    try {
      await player.replaceAsync(item.uri);
    } catch {
      // The player status event drives the error state and retry affordance.
    }
  };

  if (status === 'error') {
    return (
      <View className="flex-1 items-center justify-center px-8" style={{ backgroundColor: theme.colors.background }}>
        <Text accessibilityRole="alert" className="mb-3 text-center" style={{ color: theme.colors.textPrimary, fontFamily: typography.fontFamily.medium }}>
          {error?.message ? 'This video could not be played.' : 'This story video is unavailable.'}
        </Text>
        <Pressable accessibilityRole="button" accessibilityLabel="Retry story video" onPress={retry} className="min-h-11 flex-row items-center px-4">
          <RotateCcw size={dimensions.iconMd} color={theme.colors.icon} />
          <Text className="ml-2" style={{ color: theme.colors.textPrimary }}>Retry</Text>
        </Pressable>
      </View>
    );
  }

  return (
    <View className="flex-1" style={{ backgroundColor: theme.colors.background }}>
      <VideoView
        player={player}
        nativeControls={false}
        contentFit="contain"
        style={{ width: '100%', height: '100%' }}
        accessibilityLabel="Story video"
      />
      {status !== 'readyToPlay' ? <ActivityIndicator className="absolute self-center" style={{ top: '48%' }} size="large" color={theme.colors.surface} /> : null}
    </View>
  );
}

function TextStory({ item }: { item: Extract<StoryItem, { type: 'text' }> }) {
  const { theme } = useTheme();
  return (
    <View className="flex-1 items-center justify-center px-8" style={{ backgroundColor: theme.colors.surfaceElevated }}>
      <Text className="text-center" style={{ color: theme.colors.textPrimary, fontFamily: typography.fontFamily.semibold, fontSize: typography.fontSize.heading, lineHeight: typography.lineHeight.heading }}>
        {item.text}
      </Text>
    </View>
  );
}

export function StoryMedia(props: StoryMediaProps) {
  switch (props.item.type) {
    case 'image':
      return <ImageStory key={props.item.id} item={props.item} />;
    case 'video':
      return (
        <VideoStory
          key={props.item.id}
          item={props.item}
          shouldPlay={props.shouldPlay}
          isMuted={props.isMuted}
          onVideoProgress={props.onVideoProgress}
          onVideoComplete={props.onVideoComplete}
        />
      );
    case 'text':
      return <TextStory key={props.item.id} item={props.item} />;
  }
}
