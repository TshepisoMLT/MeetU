import { useMemo } from 'react';
import { Alert, FlatList, Pressable, Text, View } from 'react-native';
import { Plus, VolumeX } from 'lucide-react-native';

import { PostAvatar } from '@/components/post/post-avatar';
import { mockStories } from '@/data/mock-stories';
import type { StoryPreview } from '@/features/stories/types';
import { dimensions, spacing, typography, useTheme } from '@/theme';

type StoryListItem = { type: 'add'; id: 'add-story' } | ({ type: 'story' } & StoryPreview);

function sortStories(stories: StoryPreview[]) {
  return [...stories].sort((a, b) => {
    if (a.isMuted !== b.isMuted) return a.isMuted ? 1 : -1;
    if (a.hasUnseen !== b.hasUnseen) return a.hasUnseen ? -1 : 1;
    return 0;
  });
}

function StoryItem({ item }: { item: StoryListItem }) {
  const { theme } = useTheme();
  const isAddStory = item.type === 'add';
  const story = item.type === 'story' ? item : null;

  const openStory = () => {
    if (isAddStory) {
      Alert.alert('Add to your story', 'Story creation will be available in a future release.');
      return;
    }
    Alert.alert(story?.author.displayName ?? 'Story', 'The story viewer will be available in a future release.');
  };

  return (
    <Pressable
      className="w-[68px] items-center"
      accessibilityRole="button"
      accessibilityLabel={isAddStory ? 'Add a story' : `View ${story?.author.displayName}'s story`}
      onPress={openStory}>
      <View
        className="h-16 w-16 items-center justify-center rounded-full"
        style={{
          borderWidth: story?.hasUnseen ? 2 : 1,
          borderColor: story?.hasUnseen ? theme.colors.storyUnseenRing : theme.colors.border,
          padding: 3,
          backgroundColor: theme.colors.surface,
        }}>
        {isAddStory ? (
          <View className="h-full w-full items-center justify-center rounded-full" style={{ backgroundColor: theme.colors.surfaceElevated }}>
            <Plus size={dimensions.iconXl} color={theme.colors.icon} />
          </View>
        ) : (
          <PostAvatar uri={story?.author.avatarUrl} name={story?.author.displayName ?? ''} size={dimensions.avatarLg} />
        )}
      </View>
      {story?.isMuted ? (
        <View
          className="absolute right-1 top-10 h-5 w-5 items-center justify-center rounded-full"
          style={{ backgroundColor: theme.colors.surface, borderWidth: 1, borderColor: theme.colors.border }}>
          <VolumeX size={11} color={theme.colors.textSecondary} />
        </View>
      ) : null}
      <Text
        className="mt-1 w-full text-center"
        numberOfLines={1}
        style={{ color: theme.colors.textSecondary, fontFamily: typography.fontFamily.medium, fontSize: typography.fontSize.caption }}>
        {isAddStory ? 'Your story' : story?.author.username}
      </Text>
    </Pressable>
  );
}

export function StoriesSection() {
  const stories = useMemo(() => sortStories(mockStories), []);
  const data = useMemo<StoryListItem[]>(
    () => [{ type: 'add', id: 'add-story' }, ...stories.map((story) => ({ ...story, type: 'story' as const }))],
    [stories],
  );

  return (
    <View className="pb-3 pt-3">
      <FlatList
        horizontal
        data={data}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => <StoryItem item={item} />}
        contentContainerStyle={{ paddingHorizontal: spacing.three, gap: spacing.two }}
        showsHorizontalScrollIndicator={false}
        initialNumToRender={8}
        maxToRenderPerBatch={8}
        windowSize={5}
      />
    </View>
  );
}
