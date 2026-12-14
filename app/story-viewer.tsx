import { useCallback, useMemo } from 'react';
import { Stack, useLocalSearchParams, useRouter } from 'expo-router';

import { currentUser, demoUsers } from '@/data/mock-data';
import {
  mockCurrentUserStorySequence,
  mockStories,
  mockStorySequences,
} from '@/data/mock-stories';
import { StoryViewer } from '@/features/stories/viewer/components/story-viewer';
import { sortStoryPreviews } from '@/features/stories/utils/story-ordering';
import type { StoryViewerEntry } from '@/features/stories/viewer/types';
import type { StorySequence } from '@/features/stories/types';

export default function StoryViewerRoute() {
  const params = useLocalSearchParams<{ sequenceId?: string | string[]; sequenceIds?: string | string[] }>();
  const router = useRouter();
  const initialSequenceId = Array.isArray(params.sequenceId) ? params.sequenceId[0] : params.sequenceId;
  const rawSequenceIds = Array.isArray(params.sequenceIds) ? params.sequenceIds[0] : params.sequenceIds;

  const entries = useMemo<StoryViewerEntry[]>(() => {
    const previews = [
      ...((mockCurrentUserStorySequence.items.length > 0) ? [{ sequenceId: mockCurrentUserStorySequence.id, author: currentUser }] : []),
      ...sortStoryPreviews(mockStories).map((story) => ({ sequenceId: story.sequenceId, author: story.author })),
    ];
    const sequenceMap = new Map<string, StorySequence>([
      [mockCurrentUserStorySequence.id, mockCurrentUserStorySequence],
      ...mockStorySequences.map((sequence): [string, StorySequence] => [sequence.id, sequence]),
    ]);
    const orderedIds = rawSequenceIds
      ? rawSequenceIds.split(',').filter(Boolean)
      : previews.map((preview) => preview.sequenceId);

    return orderedIds.flatMap((id) => {
      const sequence = sequenceMap.get(id);
      const preview = previews.find((candidate) => candidate.sequenceId === id);
      if (!sequence || !preview) return [];
      const author = preview.author.id === currentUser.id
        ? currentUser
        : demoUsers.find((user) => user.id === preview.author.id);
      return author ? [{ sequence, author }] : [];
    });
  }, [rawSequenceIds]);

  const closeViewer = useCallback(() => {
    if (router.canGoBack()) router.back();
    else router.replace('/(tabs)');
  }, [router]);

  return (
    <>
      <Stack.Screen
        options={{
          headerShown: false,
          presentation: 'fullScreenModal',
          animation: 'fade',
          gestureEnabled: false,
        }}
      />
      <StoryViewer entries={entries} initialSequenceId={initialSequenceId} onClose={closeViewer} />
    </>
  );
}
