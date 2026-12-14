import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Alert,
  AppState,
  Keyboard,
  KeyboardAvoidingView,
  PanResponder,
  Platform,
  Pressable,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import { useIsFocused } from 'expo-router';

import { currentUser } from '@/data/mock-data';
import { useTheme } from '@/theme';
import { unavailableStoryReplyGateway } from '../services/story-reply-service';
import { unavailableStoryShareGateway } from '../services/story-share-service';
import { unavailableStoryModerationGateway } from '../services/story-moderation-service';
import { useStoryInteractions } from '../hooks/use-story-interactions';
import { useStoryPlayback } from '../hooks/use-story-playback';
import { useStoryNavigation } from '../hooks/use-story-navigation';
import { StoryControls } from './story-controls';
import { StoryHeader } from './story-header';
import { StoryLikersSheet } from './story-likers-sheet';
import { StoryMedia } from './story-media';
import { StoryProgress } from './story-progress';
import type { StoryViewerEntry } from '../types';

type StoryViewerProps = {
  entries: StoryViewerEntry[];
  initialSequenceId?: string;
  onClose: () => void;
};

export function StoryViewer({ entries, initialSequenceId, onClose }: StoryViewerProps) {
  const { theme } = useTheme();
  const isFocused = useIsFocused();
  const [isPaused, setIsPaused] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [isAppActive, setIsAppActive] = useState(AppState.currentState === 'active');
  const [isKeyboardVisible, setIsKeyboardVisible] = useState(false);
  const [isLikersVisible, setIsLikersVisible] = useState(false);
  const [videoProgress, setVideoProgress] = useState<{ itemId: string; value: number }>({ itemId: '', value: 0 });

  const handleClose = useCallback(() => onClose(), [onClose]);
  const navigation = useStoryNavigation({ entries, initialSequenceId, onClose: handleClose });
  const navigationRef = useRef(navigation);
  useEffect(() => {
    navigationRef.current = navigation;
  }, [navigation]);
  const { currentEntry, currentItem, activeItems } = navigation;
  const currentIndex = currentItem ? activeItems.findIndex((item) => item.id === currentItem.id) : 0;
  const itemId = currentItem?.id ?? '';

  const handleNextItem = useCallback(() => {
    setIsPaused(false);
    navigationRef.current.nextItem();
  }, []);

  const playback = useStoryPlayback({
    itemId,
    isActive: Boolean(currentItem && currentItem.type !== 'video' && isFocused),
    isPaused: isPaused || !isAppActive || isKeyboardVisible,
    onComplete: handleNextItem,
  });

  const interactions = useStoryInteractions(currentUser, itemId);
  const isOwner = currentEntry?.sequence.userId === currentUser.id;
  const isVideo = currentItem?.type === 'video';
  const shouldPlayVideo = Boolean(isVideo && isFocused && !isPaused && isAppActive && !isKeyboardVisible);
  const progress = isVideo
    ? videoProgress.itemId === itemId ? videoProgress.value : 0
    : playback.progress;

  const handleVideoProgress = useCallback((value: number) => {
    setVideoProgress({ itemId, value });
  }, [itemId]);

  const handleVideoComplete = useCallback(() => {
    handleNextItem();
  }, [handleNextItem]);

  const togglePause = useCallback(() => setIsPaused((paused) => !paused), []);
  const toggleMute = useCallback(() => setIsMuted((muted) => !muted), []);

  const handleReply = useCallback(async (text: string) => {
    if (!currentEntry || !currentItem) return;
    await unavailableStoryReplyGateway.sendReply({
      recipientId: currentEntry.sequence.userId,
      sequenceId: currentEntry.sequence.id,
      storyItemId: currentItem.id,
      text,
    });
  }, [currentEntry, currentItem]);

  const handleShare = useCallback(async () => {
    if (!currentEntry || !currentItem) return;
    try {
      await unavailableStoryShareGateway.shareStory({ sequenceId: currentEntry.sequence.id, storyItemId: currentItem.id });
    } catch (cause) {
      Alert.alert('Sharing unavailable', cause instanceof Error ? cause.message : 'This story could not be shared.');
    }
  }, [currentEntry, currentItem]);

  const handleReportStory = useCallback(async () => {
    if (!currentEntry || !currentItem) return;
    try {
      await unavailableStoryModerationGateway.reportStory({
        sequenceId: currentEntry.sequence.id,
        storyItemId: currentItem.id,
        authorId: currentEntry.sequence.userId,
      });
    } catch (cause) {
      Alert.alert('Reporting unavailable', cause instanceof Error ? cause.message : 'This story could not be reported.');
    }
  }, [currentEntry, currentItem]);

  const handleMuteAuthor = useCallback(async () => {
    if (!currentEntry) return;
    try {
      await unavailableStoryModerationGateway.muteAuthor(currentEntry.sequence.userId);
    } catch (cause) {
      Alert.alert('Muting unavailable', cause instanceof Error ? cause.message : 'This user could not be muted.');
    }
  }, [currentEntry]);

  const handleNextPerson = useCallback(() => {
    setIsPaused(false);
    navigationRef.current.nextPerson();
  }, []);
  const handlePreviousPerson = useCallback(() => {
    setIsPaused(false);
    navigationRef.current.previousPerson();
  }, []);

  const panResponder = useMemo(() => PanResponder.create({
    onStartShouldSetPanResponder: () => false,
    onMoveShouldSetPanResponder: (_, gesture) =>
      Math.abs(gesture.dx) > 28 && Math.abs(gesture.dx) > Math.abs(gesture.dy) * 1.25,
    onPanResponderRelease: (_, gesture) => {
      if (gesture.dx <= -70) handleNextPerson();
      else if (gesture.dx >= 70) handlePreviousPerson();
    },
  }), [handleNextPerson, handlePreviousPerson]);

  useEffect(() => {
    const appSubscription = AppState.addEventListener('change', (state) => setIsAppActive(state === 'active'));
    const showSubscription = Keyboard.addListener('keyboardDidShow', () => setIsKeyboardVisible(true));
    const hideSubscription = Keyboard.addListener('keyboardDidHide', () => setIsKeyboardVisible(false));
    return () => {
      appSubscription.remove();
      showSubscription.remove();
      hideSubscription.remove();
    };
  }, []);

  if (!currentEntry || !currentItem) {
    return (
      <SafeAreaView className="flex-1 items-center justify-center px-8" style={{ backgroundColor: theme.colors.background }}>
        <StatusBar hidden />
        <Text className="mb-4 text-center" style={{ color: theme.colors.textPrimary }}>This story is no longer available.</Text>
        <Pressable accessibilityRole="button" accessibilityLabel="Close story viewer" onPress={onClose} className="min-h-12 justify-center rounded-full px-6" style={{ backgroundColor: theme.colors.surface }}>
          <Text style={{ color: theme.colors.textPrimary }}>Close</Text>
        </Pressable>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView edges={['top', 'bottom']} className="flex-1" style={{ backgroundColor: theme.colors.background }}>
      <StatusBar hidden />
      <KeyboardAvoidingView className="flex-1" behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <View className="flex-1" {...panResponder.panHandlers}>
          <StoryMedia
            item={currentItem}
            shouldPlay={shouldPlayVideo}
            isMuted={isMuted}
            onVideoProgress={handleVideoProgress}
            onVideoComplete={handleVideoComplete}
          />

          <View pointerEvents="box-none" className="absolute inset-0 flex-row">
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Previous story item"
              className="flex-1"
              onPress={() => {
                setIsPaused(false);
                navigation.previousItem();
              }}
            />
            <Pressable accessibilityRole="button" accessibilityLabel="Next story item" className="flex-1" onPress={handleNextItem} />
          </View>

          <View pointerEvents="box-none" className="absolute inset-x-0 top-0" style={{ backgroundColor: theme.colors.scrim }}>
            <View className="px-3 pt-2">
              <StoryProgress itemIds={activeItems.map((item) => item.id)} currentIndex={currentIndex} progress={progress} />
            </View>
            <StoryHeader
              entry={currentEntry}
              publishedAt={currentItem.publishedAt}
              isOwner={isOwner}
              isPaused={isPaused}
              isVideo={currentItem.type === 'video'}
              isMuted={isMuted}
              onTogglePause={togglePause}
              onToggleMute={toggleMute}
              onReportStory={handleReportStory}
              onMuteAuthor={handleMuteAuthor}
              onClose={onClose}
            />
          </View>

          <View pointerEvents="box-none" className="absolute inset-x-0 bottom-0" style={{ backgroundColor: theme.colors.scrim }}>
            <StoryControls
              liked={interactions.liked}
              likeCount={interactions.likeCount}
              canViewLikers={isOwner}
              onLike={interactions.toggleLike}
              onShare={handleShare}
              onViewLikers={() => setIsLikersVisible(true)}
              onReply={handleReply}
            />
          </View>
        </View>
      </KeyboardAvoidingView>

      <StoryLikersSheet visible={isLikersVisible && isOwner} likers={interactions.likers} onClose={() => setIsLikersVisible(false)} />
    </SafeAreaView>
  );
}
