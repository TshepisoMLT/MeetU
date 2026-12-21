import { useCallback, useMemo, useState } from 'react';
import { router, useFocusEffect } from 'expo-router';
import { ActivityIndicator, Alert, FlatList, Pressable, RefreshControl, Text, View, type FlatListProps } from 'react-native';

import { HomeHeader } from '@/features/feed/components/home-header';
import { ImageOnlyPost, TextOnlyPost, VideoOnlyPost } from '@/features/feed/components/post';
import { mockCurrentUserStoryPreview, mockStories } from '@/features/stories/data/mock-stories';
import { currentUser } from '@/data/demo-users';
import { StoryCreationSheet } from '@/features/stories/creation/story-creation-sheet';
import { appendStoryDraftItems, getLocalStorySequences } from '@/features/stories/creation/services/draft-storage';
import { pickStoryMedia } from '@/features/stories/creation/services/media-picker';
import { StoriesSection } from '@/features/stories/components/stories-section';
import type { StoryCreationAction, StoryPreview, StorySequence } from '@/features/stories/types';
import { pauseVideoPlaybackIfNotVisible } from '@/features/feed/video-playback-registry';
import { useHomeFeed } from '@/features/feed/use-home-feed';
import type { FeedPost } from '@/features/feed/types';
import { typography, useTheme } from '@/theme';

import { getActiveStoryItems } from '@/features/stories/utils/story-ordering';

export default function HomeFeedScreen() {
  const { theme } = useTheme();
  const [isStoryCreationVisible, setIsStoryCreationVisible] = useState(false);
  const [ownStory, setOwnStory] = useState<StoryPreview | undefined>();
  const {
    posts,
    hasMore,
    isInitialLoading,
    isRefreshing,
    isLoadingMore,
    error,
    errorKind,
    refresh,
    loadMore,
    retry,
  } = useHomeFeed();

  const renderPost = useCallback(({ item }: { item: FeedPost }) => {
    switch (item.type) {
      case 'text':
        return <TextOnlyPost post={item.post} currentUser={currentUser} />;
      case 'image':
        return <ImageOnlyPost post={item.post} currentUser={currentUser} />;
      case 'video':
        return <VideoOnlyPost post={item.post} currentUser={currentUser} />;
      default:
        return null;
    }
  }, []);

  const keyExtractor = useCallback((item: FeedPost) => item.post.id, []);
  const viewabilityConfig = useMemo(() => ({ itemVisiblePercentThreshold: 50 }), []);
  const handleViewableItemsChanged = useCallback<NonNullable<FlatListProps<FeedPost>['onViewableItemsChanged']>>(
    ({ viewableItems }) => {
      const visiblePostIds = new Set(viewableItems.map(({ item }) => item.post.id));
      pauseVideoPlaybackIfNotVisible(visiblePostIds);
    },
    [],
  );

  const openStoryCreation = useCallback(() => setIsStoryCreationVisible(true), []);
  const handleStoryCreationDismiss = useCallback(() => setIsStoryCreationVisible(false), []);
  const handleStoryCreationSelect = useCallback(async (action: StoryCreationAction) => {
    if (action === 'camera') {
      router.push('/story-camera');
      return;
    }
    if (action === 'text') {
      router.push('/story-text');
      return;
    }

    const result = await pickStoryMedia();
    if (result.status === 'selected') {
      try {
        await appendStoryDraftItems(result.items);
        router.push('/story-editor');
      } catch (error) {
        Alert.alert('Unable to add media', error instanceof Error ? error.message : 'Please try again.');
      }
    } else if (result.status === 'denied') {
      Alert.alert('Gallery permission needed', 'Allow photo and video access in your device settings to select story media.');
    } else if (result.status === 'error') {
      Alert.alert('Unable to select media', result.message);
    }
  }, []);

  useFocusEffect(useCallback(() => {
    let active = true;
    getLocalStorySequences<StorySequence>().then((sequences) => {
      if (!active) return;
      const own = sequences.find((sequence) =>
        sequence.userId === currentUser.id && getActiveStoryItems(sequence).length > 0,
      );
      setOwnStory(own ? {
        ...mockCurrentUserStoryPreview,
        id: own.id,
        sequenceId: own.id,
        activeItemCount: getActiveStoryItems(own).length,
      } : undefined);
    }).catch(() => { if (active) setOwnStory(undefined); });
    return () => { active = false; };
  }, []));

  const storiesHeader = useMemo(
    () => (
      <>
        <StoriesSection
          currentUser={mockCurrentUserStoryPreview.author}
          ownStory={ownStory}
          stories={mockStories}
          onAddStory={openStoryCreation}
          onOpenOwnStory={() => {
            if (ownStory) router.push({ pathname: '/story-viewer', params: { sequenceId: ownStory.sequenceId } });
          }}
        />
        {errorKind === 'refresh' && error && posts.length > 0 ? (
          <View
            accessibilityRole="alert"
            className="mx-4 mt-3 rounded-xl border px-4 py-3"
            style={{ backgroundColor: theme.colors.surface, borderColor: theme.colors.border }}
          >
            <Text
              style={{ color: theme.colors.textPrimary, fontFamily: typography.fontFamily.regular }}
            >
              {error}
            </Text>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Retry feed refresh"
              onPress={retry}
              className="mt-2 min-h-11 justify-center self-start"
            >
              <Text
                className="underline"
                style={{ color: theme.colors.textSecondary, fontFamily: typography.fontFamily.medium }}
              >
                Try again
              </Text>
            </Pressable>
          </View>
        ) : null}
      </>
    ),
    [error, errorKind, openStoryCreation, ownStory, posts.length, retry, theme],
  );

  const emptyState = useMemo(() => {
    if (isInitialLoading) {
      return (
        <View className="items-center justify-center py-10">
          <ActivityIndicator color={theme.colors.icon} />
          <Text className="mt-3" style={{ color: theme.colors.textSecondary, fontFamily: typography.fontFamily.regular }}>
            Loading your feed…
          </Text>
        </View>
      );
    }
    if (error) {
      return (
        <View className="items-center justify-center px-6 py-10">
          <Text className="text-center" style={{ color: theme.colors.textPrimary, fontFamily: typography.fontFamily.medium }}>
            {error}
          </Text>
          <Pressable accessibilityRole="button" accessibilityLabel="Retry loading feed" onPress={retry} className="mt-3 min-h-11 justify-center px-4">
            <Text className="underline" style={{ color: theme.colors.textSecondary }}>Try again</Text>
          </Pressable>
        </View>
      );
    }
    return (
      <View className="items-center justify-center py-10">
        <Text style={{ color: theme.colors.textSecondary, fontFamily: typography.fontFamily.regular }}>
          No posts yet. Check back later.
        </Text>
      </View>
    );
  }, [error, isInitialLoading, retry, theme]);

  const footer = useMemo(() => {
    if (isLoadingMore) {
      return <ActivityIndicator className="py-5" color={theme.colors.icon} />;
    }
    if (errorKind === 'more' && error && posts.length > 0) {
      return (
        <Pressable accessibilityRole="button" accessibilityLabel="Retry loading more posts" onPress={retry} className="min-h-11 justify-center py-3">
          <Text className="text-center underline" style={{ color: theme.colors.textSecondary }}>{error} Tap to retry.</Text>
        </Pressable>
      );
    }
    if (!hasMore && posts.length > 0) {
      return (
        <Text className="py-5 text-center" style={{ color: theme.colors.textMuted, fontFamily: typography.fontFamily.regular, fontSize: typography.fontSize.caption }}>
          You’re all caught up.
        </Text>
      );
    }
    return undefined;
  }, [error, errorKind, hasMore, isLoadingMore, posts.length, retry, theme]);

  return (
    <View className="flex-1" style={{ backgroundColor: theme.colors.background }}>
      <HomeHeader />
      <FlatList
        className="flex-1"
        data={posts}
        renderItem={renderPost}
        keyExtractor={keyExtractor}
        ListHeaderComponent={storiesHeader}
        ListEmptyComponent={emptyState}
        ListFooterComponent={footer}
        contentContainerClassName="pb-6 pt-1"
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={isRefreshing}
            onRefresh={refresh}
            tintColor={theme.colors.icon}
            colors={[theme.colors.icon]}
          />
        }
        onEndReached={loadMore}
        onEndReachedThreshold={0.5}
        onViewableItemsChanged={handleViewableItemsChanged}
        viewabilityConfig={viewabilityConfig}
        initialNumToRender={5}
        maxToRenderPerBatch={5}
        updateCellsBatchingPeriod={50}
        windowSize={7}
        removeClippedSubviews={false}
      />
      <StoryCreationSheet
        visible={isStoryCreationVisible}
        onDismiss={handleStoryCreationDismiss}
        onSelect={handleStoryCreationSelect}
      />
    </View>
  );
}
