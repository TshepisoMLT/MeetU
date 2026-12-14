import type { StoryPreview, StorySequence } from '../types';

export function getActiveStoryItems(
  sequence: StorySequence,
  now: Date = new Date(),
) {
  const timestamp = now.getTime();
  return sequence.items.filter((item) => {
    const expiresAt = Date.parse(item.expiresAt);
    return Number.isFinite(expiresAt) && expiresAt > timestamp;
  });
}

export function sortStoryPreviews(stories: StoryPreview[]): StoryPreview[] {
  return [...stories].sort((first, second) => {
    if (first.isMuted !== second.isMuted) return first.isMuted ? 1 : -1;
    if (first.hasUnseen !== second.hasUnseen) return first.hasUnseen ? -1 : 1;
    return first.author.displayName.localeCompare(second.author.displayName);
  });
}
