import { useCallback, useMemo, useState } from 'react';
import { useRouter } from 'expo-router';
import { ActivityIndicator, Alert, FlatList, Pressable, RefreshControl, Text, View, type FlatListProps } from 'react-native';

import { HomeHeader } from '@/components/navigation/home-header';
import { ImageOnlyPost, TextOnlyPost, VideoOnlyPost } from '@/components/post';
import { mockCurrentUserStoryPreview, mockStories } from '@/data/mock-stories';
import { sortStoryPreviews } from '@/features/stories/utils/story-ordering';
import { currentUser } from '@/data/mock-data';
import { StoryCreationSheet } from '@/features/stories/creation/story-creation-sheet';
import { StoriesSection } from '@/features/stories/components/stories-section';
import type { StoryCreationAction } from '@/features/stories/types';
import { pauseVideoPlaybackIfNotVisible } from '@/features/feed/video-playback-registry';
import { useHomeFeed } from '@/features/feed/use-home-feed';
import type { FeedPost } from '@/features/feed/types';
import { typography, useTheme } from '@/theme';

function FeedSeparator() {
  return <View className="h-4" />;
}

const creationActionLabels: Record<StoryCreationAction, string> = {
  camera: 'Camera',
  gallery: 'Gallery',
  text: 'Text Story',
};

export default function HomeScreen() {
  const router = useRouter();
  const { theme } = useTheme();
  const [isStoryCreationVisible, setIsStoryCreationVisible] = useState(false);
  const {
    posts,
    hasMore,
    isInitialLoading,
    isRefreshing,
    isLoadingMore,
    error,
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
  const storySequenceIds = useMemo(
    () => [
      ...(mockCurrentUserStoryPreview.activeItemCount > 0 ? [mockCurrentUserStoryPreview.sequenceId] : []),
      ...sortStoryPreviews(mockStories).map((story) => story.sequenceId),
    ],
    [],
  );
  const openStoryViewer = useCallback((sequenceId: string) => {
    router.push({
      pathname: '/story-viewer',
      params: { sequenceId, sequenceIds: storySequenceIds.join(',') },
    });
  }, [router, storySequenceIds]);
  const handleStoryCreationDismiss = useCallback(() => setIsStoryCreationVisible(false), []);
  const handleStoryCreationSelect = useCallback((action: StoryCreationAction) => {
    Alert.alert(
      `${creationActionLabels[action]} unavailable`,
      'This story creation destination has not been implemented yet.',
    );
  }, []);

  const storiesHeader = useMemo(
    () => (
      <StoriesSection
        currentUser={mockCurrentUserStoryPreview.author}
        ownStory={mockCurrentUserStoryPreview.activeItemCount > 0 ? mockCurrentUserStoryPreview : undefined}
        stories={mockStories}
        onAddStory={openStoryCreation}
        onOpenOwnStory={() => openStoryViewer(mockCurrentUserStoryPreview.sequenceId)}
        onOpenStory={(story) => openStoryViewer(story.sequenceId)}
      />
    ),
    [openStoryCreation, openStoryViewer],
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
    if (error && posts.length > 0) {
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
  }, [error, hasMore, isLoadingMore, posts.length, retry, theme]);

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
        ItemSeparatorComponent={FeedSeparator}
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
