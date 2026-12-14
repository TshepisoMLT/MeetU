import { getActiveStoryItems } from '../../utils/story-ordering';
import type { StoryViewerEntry, StoryViewerPosition } from '../types';

export function getAvailableViewerEntries(
  entries: StoryViewerEntry[],
  now: Date = new Date(),
): StoryViewerEntry[] {
  return entries.filter((entry) => getActiveStoryItems(entry.sequence, now).length > 0);
}

export function findInitialSequenceIndex(
  entries: StoryViewerEntry[],
  sequenceId?: string,
): number {
  if (!entries.length) return -1;
  const found = sequenceId ? entries.findIndex((entry) => entry.sequence.id === sequenceId) : 0;
  return found >= 0 ? found : 0;
}

export function getNextStoryPosition(
  entries: StoryViewerEntry[],
  position: StoryViewerPosition,
  now: Date = new Date(),
): StoryViewerPosition | null {
  const entry = entries[position.sequenceIndex];
  if (!entry) return null;
  const items = getActiveStoryItems(entry.sequence, now);
  if (position.itemIndex < items.length - 1) {
    return { ...position, itemIndex: position.itemIndex + 1 };
  }
  const nextSequenceIndex = entries.findIndex((candidate, index) =>
    index > position.sequenceIndex && getActiveStoryItems(candidate.sequence, now).length > 0,
  );
  return nextSequenceIndex < 0 ? null : { sequenceIndex: nextSequenceIndex, itemIndex: 0 };
}

export function getPreviousStoryPosition(
  entries: StoryViewerEntry[],
  position: StoryViewerPosition,
  now: Date = new Date(),
): StoryViewerPosition | null {
  if (position.itemIndex > 0) return { ...position, itemIndex: position.itemIndex - 1 };
  for (let index = position.sequenceIndex - 1; index >= 0; index -= 1) {
    const items = getActiveStoryItems(entries[index].sequence, now);
    if (items.length) return { sequenceIndex: index, itemIndex: items.length - 1 };
  }
  return null;
}

export function getAdjacentPersonPosition(
  entries: StoryViewerEntry[],
  position: StoryViewerPosition,
  direction: 'next' | 'previous',
  now: Date = new Date(),
): StoryViewerPosition | null {
  const step = direction === 'next' ? 1 : -1;
  for (let index = position.sequenceIndex + step; index >= 0 && index < entries.length; index += step) {
    if (getActiveStoryItems(entries[index].sequence, now).length) {
      return { sequenceIndex: index, itemIndex: 0 };
    }
  }
  return null;
}

export type ActiveStoryItem = ReturnType<typeof getActiveStoryItems>[number];
