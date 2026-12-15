import { useMemo } from 'react';
import { View } from 'react-native';

import type { StoryPreview } from '../types';
import { sortStoryPreviews } from '../utils/story-ordering';
import { StoriesList } from './stories-list';

type StoriesSectionProps = {
  currentUser: StoryPreview['author'];
  ownStory?: StoryPreview;
  stories: StoryPreview[];
  onAddStory: () => void;
  onOpenOwnStory?: () => void;
  onOpenStory?: (story: StoryPreview) => void;
};

export function StoriesSection({
  currentUser,
  ownStory,
  stories,
  onAddStory,
  onOpenOwnStory,
  onOpenStory,
}: StoriesSectionProps) {
  const orderedStories = useMemo(() => sortStoryPreviews(stories), [stories]);

  return (
    <View className="pb-3 pt-3">
      <StoriesList
        currentUser={currentUser}
        ownStory={ownStory}
        stories={orderedStories}
        onAddStory={onAddStory}
        onOpenOwnStory={onOpenOwnStory}
        onOpenStory={onOpenStory}
      />
    </View>
  );
}
