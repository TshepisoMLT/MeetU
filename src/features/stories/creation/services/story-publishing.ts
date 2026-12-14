import type { StorySequence, StoryItem } from '@/features/stories/types';

import type { StoryDraft } from '../types';
import { STORY_CREATION_LIMITS } from '../types';
import { getLocalStorySequences, saveLocalStorySequences } from './draft-storage';
import { validateStoryDraft } from './media-validation';

export type LocalStoryPublishResult = {
  sequence: StorySequence;
  persistence: 'local-only';
};

let publishInProgress = false;
function createId(prefix: string): string {
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

/**
 * Development-only persistence boundary. No authentication provider, story
 * schema, or remote media bucket is configured in this repository.
 */
export async function saveStorySequenceLocally(
  draft: StoryDraft,
  authorId: string,
  now = new Date(),
): Promise<LocalStoryPublishResult> {
  if (publishInProgress) throw new Error('A story save is already in progress.');
  const validation = validateStoryDraft(draft.items, true);
  if (!validation.valid) throw new Error(validation.reason);
  if (!authorId.trim()) throw new Error('A signed-in author is required.');

  publishInProgress = true;
  try {
    const sequences = await getLocalStorySequences<StorySequence>();
    const duplicate = sequences.find((sequence) =>
      sequence.authorId === authorId && sequence.publishedDraftIds?.includes(draft.id),
    );
    if (duplicate) return { sequence: duplicate, persistence: 'local-only' };

    const nowIso = now.toISOString();
    const activeIndex = sequences.findIndex((sequence) =>
      sequence.authorId === authorId &&
      sequence.items.some((item) => new Date(item.expiresAt).getTime() > now.getTime()),
    );
    const sequenceId = activeIndex >= 0 ? sequences[activeIndex].id : createId('story-sequence');
    const newItems: StoryItem[] = draft.items.map((item): StoryItem => {
      const publishedAt = nowIso;
      const expiresAt = new Date(now.getTime() + STORY_CREATION_LIMITS.storyLifetimeHours * 60 * 60 * 1000).toISOString();
      const base = {
        id: createId('story-item'), sequenceId, publishedAt, expiresAt,
        caption: item.caption.trim() || undefined, textOverlays: item.textOverlays,
      };
      switch (item.type) {
        case 'image': return { ...base, type: 'image', mediaUri: item.uri };
        case 'video': return { ...base, type: 'video', mediaUri: item.uri, duration: item.duration };
        case 'text': return {
          ...base, type: 'text', text: item.text.trim(), textStyle: item.textStyle, alignment: item.alignment,
        };
      }
    });

    let sequence: StorySequence;
    if (activeIndex >= 0) {
      const existing = sequences[activeIndex];
      sequence = { ...existing, updatedAt: nowIso, publishedDraftIds: [...(existing.publishedDraftIds ?? []), draft.id], items: [...existing.items, ...newItems] };
      sequences[activeIndex] = sequence;
    } else {
      sequence = { id: sequenceId, authorId, createdAt: nowIso, updatedAt: nowIso, publishedDraftIds: [draft.id], items: newItems };
      sequences.unshift(sequence);
    }
    await saveLocalStorySequences(sequences);
    return { sequence, persistence: 'local-only' };
  } finally {
    publishInProgress = false;
  }
}
