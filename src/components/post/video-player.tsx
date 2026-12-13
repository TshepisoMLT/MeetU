import { useEvent } from 'expo';
import { useVideoPlayer, VideoView } from 'expo-video';
import { useEffect, useRef, useState } from 'react';
import { ActivityIndicator, AppState, Pressable, Text, View, type GestureResponderEvent, type AccessibilityActionEvent } from 'react-native';
import { Maximize, Pause, Play, RotateCcw, Volume2, VolumeX } from 'lucide-react-native';

import { dimensions, typography, useTheme } from '@/theme';
import { claimVideoPlayback, releaseVideoPlayback } from '@/features/feed/video-playback-registry';

type VideoPlayerProps = {
  uri: string;
  postId: string;
  accessibilityLabel: string;
};

function formatTime(seconds: number) {
  if (!Number.isFinite(seconds) || seconds < 0) return '0:00';
  const wholeSeconds = Math.floor(seconds);
  const minutes = Math.floor(wholeSeconds / 60);
  return `${minutes}:${String(wholeSeconds % 60).padStart(2, '0')}`;
}

export function VideoPlayer({ uri, postId, accessibilityLabel }: VideoPlayerProps) {
  const { theme } = useTheme();
  const videoViewRef = useRef<VideoView>(null);
  const [progressWidth, setProgressWidth] = useState(0);
  const [retrying, setRetrying] = useState(false);

  const player = useVideoPlayer(uri, (instance) => {
    instance.timeUpdateEventInterval = 0.25;
    instance.muted = true;
    instance.staysActiveInBackground = false;
  });

  const { status, error } = useEvent(player, 'statusChange', { status: player.status });
  const { isPlaying } = useEvent(player, 'playingChange', { isPlaying: player.playing });
  const { muted } = useEvent(player, 'mutedChange', { muted: player.muted });
  const timeUpdate = useEvent(player, 'timeUpdate');
  const sourceLoad = useEvent(player, 'sourceLoad');
  const currentTime = timeUpdate?.currentTime ?? player.currentTime;
  const bufferedPosition = timeUpdate?.bufferedPosition ?? player.bufferedPosition;
  const duration = sourceLoad?.duration ?? player.duration;

  useEffect(() => {
    const subscription = AppState.addEventListener('change', (state) => {
      if (state !== 'active') player.pause();
    });
    return () => subscription.remove();
  }, [player]);

  useEffect(() => () => releaseVideoPlayback(player), [player]);

  const isLoading = retrying || status === 'loading' || status === 'idle';
  const isBuffering = isPlaying && bufferedPosition >= 0 && bufferedPosition <= currentTime + 0.15;
  const isCompleted = duration > 0 && currentTime >= duration - 0.25 && !isPlaying;
  const progress = duration > 0 ? Math.min(1, Math.max(0, currentTime / duration)) : 0;

  const togglePlayback = () => {
    if (isLoading || status === 'error') return;
    if (isPlaying) {
      player.pause();
      return;
    }
    if (isCompleted) player.replay();
    claimVideoPlayback(player, postId);
    player.play();
  };

  const seekTo = (position: number) => {
    if (duration <= 0 || status !== 'readyToPlay') return;
    // expo-video documents currentTime assignment as its absolute-seek API.
    // eslint-disable-next-line react-hooks/immutability
    player.currentTime = Math.min(duration, Math.max(0, position));
  };

  const toggleMuted = () => {
    // expo-video exposes mute control through this imperative player property.
    // eslint-disable-next-line react-hooks/immutability
    player.muted = !muted;
  };

  const handleProgressPress = (event: GestureResponderEvent) => {
    if (progressWidth <= 0) return;
    seekTo((event.nativeEvent.locationX / progressWidth) * duration);
  };

  const handleProgressAccessibility = (event: AccessibilityActionEvent) => {
    if (event.nativeEvent.actionName === 'increment') seekTo(currentTime + 10);
    if (event.nativeEvent.actionName === 'decrement') seekTo(currentTime - 10);
  };

  const retry = async () => {
    setRetrying(true);
    try {
      await player.replaceAsync(uri);
    } catch {
      // The player status event supplies the user-facing failure state.
    } finally {
      setRetrying(false);
    }
  };

  const enterFullscreen = async () => {
    try {
      await videoViewRef.current?.enterFullscreen();
    } catch {
      // Fullscreen is optional on platforms that do not expose it.
    }
  };

  return (
    <View
      className="w-full overflow-hidden"
      style={{ aspectRatio: 16 / 9, borderRadius: theme.radius.lg, backgroundColor: theme.colors.scrim }}>
      <VideoView
        ref={videoViewRef}
        player={player}
        nativeControls={false}
        contentFit="contain"
        fullscreenOptions={{ enable: true }}
        style={{ position: 'absolute', top: 0, right: 0, bottom: 0, left: 0 }}
        accessibilityLabel={accessibilityLabel}
      />

      <View className="absolute inset-0 justify-between" pointerEvents="box-none">
        {status === 'error' ? (
          <View className="flex-1 items-center justify-center px-5" style={{ backgroundColor: theme.colors.scrim }}>
            <Text className="mb-3 text-center" accessibilityRole="alert" style={{ color: theme.colors.surface, fontFamily: typography.fontFamily.medium, fontSize: typography.fontSize.body }}>
              Video could not be loaded.
            </Text>
            <Pressable
              className="min-h-11 flex-row items-center justify-center rounded-full px-4"
              style={{ backgroundColor: theme.colors.surface }}
              accessibilityRole="button"
              accessibilityLabel="Retry video"
              onPress={retry}>
              <RotateCcw size={dimensions.iconMd} color={theme.colors.textPrimary} />
              <Text className="ml-2" style={{ color: theme.colors.textPrimary, fontFamily: typography.fontFamily.semibold, fontSize: typography.fontSize.caption }}>Retry</Text>
            </Pressable>
            {error?.message ? (
              <Text className="mt-2 text-center" numberOfLines={2} style={{ color: theme.colors.surface, fontSize: typography.fontSize.caption }}>{error.message}</Text>
            ) : null}
          </View>
        ) : (
          <>
            <View className="flex-1 items-center justify-center">
              {isLoading || isBuffering ? (
                <ActivityIndicator size="large" color={theme.colors.surface} />
              ) : (
                <Pressable
                  className="h-16 w-16 items-center justify-center rounded-full"
                  style={{ backgroundColor: theme.colors.scrim }}
                  accessibilityRole="button"
                  accessibilityLabel={isCompleted ? 'Replay video' : isPlaying ? 'Pause video' : 'Play video'}
                  accessibilityState={{ selected: isPlaying, busy: isBuffering }}
                  onPress={togglePlayback}>
                  {isCompleted ? (
                    <RotateCcw size={dimensions.iconXl} color={theme.colors.surface} />
                  ) : isPlaying ? (
                    <Pause size={dimensions.iconXl} color={theme.colors.surface} fill={theme.colors.surface} />
                  ) : (
                    <Play size={dimensions.iconXl} color={theme.colors.surface} fill={theme.colors.surface} />
                  )}
                </Pressable>
              )}
            </View>

            <View className="px-3 pb-2 pt-1" style={{ backgroundColor: theme.colors.scrim }}>
              <View className="mb-1 flex-row items-center justify-between">
                <Text style={{ color: theme.colors.surface, fontFamily: typography.fontFamily.medium, fontSize: typography.fontSize.caption }}>
                  {formatTime(currentTime)} / {formatTime(duration)}
                </Text>
                <View className="flex-row items-center">
                  <Pressable
                    className="h-11 w-11 items-center justify-center"
                    accessibilityRole="button"
                    accessibilityLabel={muted ? 'Unmute video' : 'Mute video'}
                    accessibilityState={{ selected: !muted }}
                    onPress={toggleMuted}>
                    {muted ? <VolumeX size={dimensions.iconLg} color={theme.colors.surface} /> : <Volume2 size={dimensions.iconLg} color={theme.colors.surface} />}
                  </Pressable>
                  <Pressable
                    className="h-11 w-11 items-center justify-center"
                    accessibilityRole="button"
                    accessibilityLabel="Enter fullscreen video"
                    onPress={enterFullscreen}>
                    <Maximize size={dimensions.iconLg} color={theme.colors.surface} />
                  </Pressable>
                </View>
              </View>
              <Pressable
                className="h-6 justify-center"
                accessibilityRole="adjustable"
                accessibilityLabel="Video playback position"
                accessibilityValue={{ min: 0, max: duration || 0, now: currentTime }}
                accessibilityActions={[{ name: 'increment', label: 'Seek forward 10 seconds' }, { name: 'decrement', label: 'Seek backward 10 seconds' }]}
                onAccessibilityAction={handleProgressAccessibility}
                onLayout={(event) => setProgressWidth(event.nativeEvent.layout.width)}
                onPress={handleProgressPress}>
                <View className="h-1.5 overflow-hidden rounded-full" style={{ backgroundColor: theme.colors.textMuted }}>
                  <View className="h-full rounded-full" style={{ width: `${progress * 100}%`, backgroundColor: theme.colors.surface }} />
                </View>
              </Pressable>
            </View>
          </>
        )}
      </View>
    </View>
  );
}
