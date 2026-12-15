import { FlatList } from 'react-native';

import { spacing } from '@/theme';
import type { StoryPreview } from '../types';
import { AddStoryItem } from './add-story-item';
import { StoryItem } from './story-item';
import { YourStoryItem } from './your-story-item';

type StoriesListProps = {
  currentUser: StoryPreview['author'];
  ownStory?: StoryPreview;
  stories: StoryPreview[];
  onAddStory: () => void;
  onOpenOwnStory?: () => void;
  onOpenStory?: (story: StoryPreview) => void;
};

type StoryListEntry =
  | { id: 'add-story'; type: 'add' }
  | { id: string; type: 'own' | 'other'; story: StoryPreview };

export function StoriesList({
  currentUser,
  ownStory,
  stories,
  onAddStory,
  onOpenOwnStory,
  onOpenStory,
}: StoriesListProps) {
  const data: StoryListEntry[] = [
    { id: 'add-story', type: 'add' },
    ...(ownStory ? [{ id: ownStory.id, type: 'own' as const, story: ownStory }] : []),
    ...stories.map((story) => ({ id: story.id, type: 'other' as const, story })),
  ];

  return (
    <FlatList
      horizontal
      data={data}
      keyExtractor={(item) => item.id}
      renderItem={({ item }) => {
        if (item.type === 'add') {
          return <AddStoryItem currentUser={currentUser} onPress={onAddStory} />;
        }
        if (item.type === 'own') {
          return <YourStoryItem story={item.story} onPress={onOpenOwnStory} />;
        }
        return <StoryItem story={item.story} onPress={onOpenStory ? () => onOpenStory(item.story) : undefined} />;
      }}
      contentContainerStyle={{ paddingHorizontal: spacing.three, gap: spacing.two }}
      showsHorizontalScrollIndicator={false}
      initialNumToRender={8}
      maxToRenderPerBatch={8}
      windowSize={5}
    />
  );
}
