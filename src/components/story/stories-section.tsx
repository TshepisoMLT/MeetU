import { useCallback, useMemo, useState } from 'react';
import { router, useFocusEffect } from 'expo-router';
import { Alert, FlatList, Pressable, Text, View } from 'react-native';
import { Plus, VolumeX } from 'lucide-react-native';

import { PostAvatar } from '@/components/post/post-avatar';
import { currentUser } from '@/data/mock-data';
import { mockStories } from '@/data/mock-stories';
import { getLocalStorySequences } from '@/features/stories/creation/services/draft-storage';
import type { StorySequence, StoryPreview } from '@/features/stories/types';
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
      router.push('/story-create');
    } else if (story?.sequenceId) {
      router.push({ pathname: '/story-viewer', params: { sequenceId: story.sequenceId } });
    } else {
      Alert.alert('Story preview', 'This sample story does not have playable media yet.');
    }
  };

  return (
    <Pressable className="w-[68px] items-center" accessibilityRole="button"
      accessibilityLabel={isAddStory ? 'Add to your story' : `${story?.author.displayName}'s story${story?.hasUnseen ? ', unseen' : ''}${story?.isMuted ? ', muted' : ''}`}
      onPress={openStory}>
      <View className="h-16 w-16 items-center justify-center rounded-full" style={{
        borderWidth: story?.hasUnseen ? 2 : 1,
        borderColor: story?.hasUnseen ? theme.colors.storyUnseenRing : theme.colors.border,
        padding: 3, backgroundColor: theme.colors.surface,
      }}>
        {isAddStory ? (
          <View className="h-full w-full">
            <PostAvatar uri={currentUser.avatarUrl} name={currentUser.displayName} size={dimensions.avatarLg} />
            <View className="absolute bottom-0 right-0 h-6 w-6 items-center justify-center rounded-full border-2"
              style={{ backgroundColor: theme.colors.surface, borderColor: theme.colors.background }}>
              <Plus size={13} color={theme.colors.textPrimary} />
            </View>
          </View>
        ) : (
          <PostAvatar uri={story?.author.avatarUrl} name={story?.author.displayName ?? ''} size={dimensions.avatarLg} />
        )}
      </View>
      {story?.isMuted ? (
        <View className="absolute right-1 top-10 h-5 w-5 items-center justify-center rounded-full" style={{ backgroundColor: theme.colors.surface, borderWidth: 1, borderColor: theme.colors.border }}>
          <VolumeX size={11} color={theme.colors.textSecondary} />
        </View>
      ) : null}
      <Text className="mt-1 w-full text-center" numberOfLines={1} style={{ color: theme.colors.textSecondary, fontFamily: typography.fontFamily.medium, fontSize: typography.fontSize.caption }}>
        {isAddStory ? 'Add Story' : story?.author.id === currentUser.id ? 'Your Story' : story?.author.username}
      </Text>
    </Pressable>
  );
}

export function StoriesSection() {
  const [ownSequence, setOwnSequence] = useState<StorySequence | null>(null);

  useFocusEffect(useCallback(() => {
    let active = true;
    getLocalStorySequences<StorySequence>().then((sequences) => {
      if (!active) return;
      const now = Date.now();
      const own = sequences.find((sequence) =>
        sequence.authorId === currentUser.id &&
        sequence.items.some((item) => new Date(item.expiresAt).getTime() > now),
      );
      setOwnSequence(own ?? null);
    }).catch(() => { if (active) setOwnSequence(null); });
    return () => { active = false; };
  }, []));

  const stories = useMemo(() => {
    const ownStory: StoryPreview[] = ownSequence
      ? [{ id: `own-${ownSequence.id}`, sequenceId: ownSequence.id, author: currentUser, hasUnseen: true, isMuted: false }]
      : [];
    return sortStories([...ownStory, ...mockStories]);
  }, [ownSequence]);
  const data = useMemo<StoryListItem[]>(
    () => [{ type: 'add', id: 'add-story' }, ...stories.map((story) => ({ ...story, type: 'story' as const }))],
    [stories],
  );

  return (
    <View className="pb-3 pt-3">
      <FlatList horizontal data={data} keyExtractor={(item) => item.id}
        renderItem={({ item }) => <StoryItem item={item} />}
        contentContainerStyle={{ paddingHorizontal: spacing.three, gap: spacing.two }}
        showsHorizontalScrollIndicator={false} initialNumToRender={8} maxToRenderPerBatch={8} windowSize={5} />
    </View>
  );
}
