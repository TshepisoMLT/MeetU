import type { StoryItem, StoryPreview, StorySequence } from '../types';

export function getActiveStoryItems(
  sequence: StorySequence,
  now: Date = new Date(),
): StoryItem[] {
  const timestamp = now.getTime();
  return sequence.items.filter((item) => {
    const publishedAt = Date.parse(item.publishedAt);
    const expiresAt = Date.parse(item.expiresAt);
    return Number.isFinite(publishedAt) && Number.isFinite(expiresAt)
      && publishedAt <= timestamp && expiresAt > timestamp;
  });
}

/** Appends a new item without changing any existing item's publication or expiry timestamps. */
export function appendStoryItem(
  sequence: StorySequence,
  item: StoryItem,
): StorySequence {
  return { ...sequence, items: [...sequence.items, item] };
}

export function sortStoryPreviews(stories: StoryPreview[]): StoryPreview[] {
  return [...stories].sort((first, second) => {
    if (first.isMuted !== second.isMuted) return first.isMuted ? 1 : -1;
    if (first.hasUnseen !== second.hasUnseen) return first.hasUnseen ? -1 : 1;
    return 0;
  });
}
