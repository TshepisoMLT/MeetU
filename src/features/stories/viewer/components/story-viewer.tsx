import { useCallback, useMemo, useState } from 'react';
import {
  Alert,
  AppState,
  Keyboard,
  KeyboardAvoidingView,
  PanResponder,
  Platform,
  Pressable,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';

import { currentUser } from '@/data/mock-data';
import { unavailableStoryReplyGateway } from '../services/story-reply-service';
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
  const [isPaused, setIsPaused] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [isAppActive, setIsAppActive] = useState(AppState.currentState === 'active');
  const [isKeyboardVisible, setIsKeyboardVisible] = useState(false);
  const [isLikersVisible, setIsLikersVisible] = useState(false);
  const [videoProgress, setVideoProgress] = useState<{ itemId: string; value: number }>({ itemId: '', value: 0 });

  const navigation = useStoryNavigation({ entries, initialSequenceId, onClose });
  const { currentEntry, currentItem, activeItems, position } = navigation;
  const itemId = currentItem?.id ?? '';

  const handleNextItem = useCallback(() => {
    setIsPaused(false);
    navigation.nextItem();
  }, [navigation.nextItem]);

  const playback = useStoryPlayback({
    itemId,
    isActive: Boolean(currentItem && currentItem.type !== 'video'),
    isPaused: isPaused || !isAppActive || isKeyboardVisible,
    onComplete: handleNextItem,
  });

  const interactions = useStoryInteractions(currentUser, itemId);
  const isOwner = currentEntry?.sequence.userId === currentUser.id;
  const isVideo = currentItem?.type === 'video';
  const shouldPlayVideo = Boolean(isVideo && !isPaused && isAppActive && !isKeyboardVisible);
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

  const handleShare = useCallback(() => {
    Alert.alert(
      'Story sharing unavailable',
      'This app does not yet provide a story link or a privacy-aware sharing destination.',
    );
  }, []);

  const panResponder = useMemo(() => PanResponder.create({
    onStartShouldSetPanResponder: () => false,
    onMoveShouldSetPanResponder: (_, gesture) =>
      Math.abs(gesture.dx) > 28 && Math.abs(gesture.dx) > Math.abs(gesture.dy) * 1.25,
    onPanResponderRelease: (_, gesture) => {
      if (gesture.dx <= -70) {
        setIsPaused(false);
        navigation.nextPerson();
      } else if (gesture.dx >= 70) {
        setIsPaused(false);
        navigation.previousPerson();
      }
    },
  }), [navigation.nextPerson, navigation.previousPerson]);

  // Route focus and app foreground are independent playback gates.
  const appStateSubscription = useMemo(() => null, []);
  void appStateSubscription;

  // AppState and keyboard listeners are attached by the focused viewer only.
  useMemo(() => {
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
      <SafeAreaView className="flex-1 items-center justify-center px-8" style={{ backgroundColor: '#171717' }}>
        <StatusBar hidden />
        <View className="items-center">
          <View className="mb-5 h-2 w-14 rounded-full" style={{ backgroundColor: '#777777' }} />
          <Pressable accessibilityRole="button" accessibilityLabel="Close story viewer" onPress={onClose} className="min-h-12 justify-center px-6">
            <View className="rounded-full px-5 py-3" style={{ backgroundColor: '#FFFFFF' }}>
              <View />
            </View>
          </Pressable>
        </View>
      </SafeAreaView>
    );
  }

  const storyItems = activeItems;
  const publishedAt = currentItem.publishedAt;

  return (
    <SafeAreaView edges={['top', 'bottom']} className="flex-1" style={{ backgroundColor: '#171717' }}>
      <StatusBar hidden />
      <KeyboardAvoidingView
        className="flex-1"
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        keyboardVerticalOffset={0}>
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
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Next story item"
              className="flex-1"
              onPress={handleNextItem}
            />
          </View>

          <View pointerEvents="box-none" className="absolute inset-x-0 top-0">
            <View className="px-3 pt-2">
              <StoryProgress
                itemIds={storyItems.map((item) => item.id)}
                currentIndex={position.itemIndex}
                progress={progress}
              />
            </View>
            <StoryHeader
              entry={currentEntry}
              publishedAt={publishedAt}
              isOwner={isOwner}
              isPaused={isPaused}
              isVideo={currentItem.type === 'video'}
              isMuted={isMuted}
              onTogglePause={togglePause}
              onToggleMute={toggleMute}
              onClose={onClose}
            />
          </View>

          <View pointerEvents="box-none" className="absolute inset-x-0 bottom-0">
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

      <StoryLikersSheet
        visible={isLikersVisible && isOwner}
        likers={interactions.likers}
        onClose={() => setIsLikersVisible(false)}
      />
    </SafeAreaView>
  );
}
