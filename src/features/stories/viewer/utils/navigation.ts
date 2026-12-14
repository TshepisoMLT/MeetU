import { getActiveStoryItems } from '../../utils/story-ordering';
import type { StoryViewerEntry } from '../types';

export function getAvailableViewerEntries(
  entries: StoryViewerEntry[],
  now: Date = new Date(),
): StoryViewerEntry[] {
  return entries.filter((entry) => getActiveStoryItems(entry.sequence, now).length > 0);
}
