import { useCallback, useEffect, useMemo, useState } from 'react';

import { getActiveStoryItems } from '../../utils/story-ordering';
import {
  findInitialSequenceIndex,
  getAdjacentPersonPosition,
  getAvailableViewerEntries,
  getNextStoryPosition,
  getPreviousStoryPosition,
} from '../utils/navigation';
import type { StoryViewerEntry, StoryViewerPosition } from '../types';

type UseStoryNavigationOptions = {
  entries: StoryViewerEntry[];
  initialSequenceId?: string;
  onClose: () => void;
};

export function useStoryNavigation({ entries, initialSequenceId, onClose }: UseStoryNavigationOptions) {
  const [now, setNow] = useState(() => new Date());
  const [position, setPosition] = useState<StoryViewerPosition>(() => ({
    sequenceIndex: Math.max(0, findInitialSequenceIndex(entries, initialSequenceId)),
    itemIndex: 0,
  }));

  useEffect(() => {
    const interval = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(interval);
  }, []);

  const availableEntries = useMemo(() => getAvailableViewerEntries(entries, now), [entries, now]);
  const currentEntry = availableEntries[position.sequenceIndex] ?? null;
  const activeItems = currentEntry ? getActiveStoryItems(currentEntry.sequence, now) : [];
  const currentItem = activeItems[position.itemIndex] ?? null;

  useEffect(() => {
    if (!availableEntries.length) {
      onClose();
      return;
    }
    if (position.sequenceIndex >= availableEntries.length) {
      setPosition({ sequenceIndex: availableEntries.length - 1, itemIndex: 0 });
      return;
    }
    if (activeItems.length && position.itemIndex >= activeItems.length) {
      setPosition((current) => ({ ...current, itemIndex: activeItems.length - 1 }));
    }
  }, [activeItems.length, availableEntries.length, onClose, position.itemIndex, position.sequenceIndex]);

  const moveTo = useCallback((next: StoryViewerPosition | null) => {
    if (next) setPosition(next);
    else onClose();
  }, [onClose]);

  const nextItem = useCallback(() => {
    moveTo(getNextStoryPosition(availableEntries, position, now));
  }, [availableEntries, moveTo, now, position]);

  const previousItem = useCallback(() => {
    const previous = getPreviousStoryPosition(availableEntries, position, now);
    if (previous) setPosition(previous);
  }, [availableEntries, now, position]);

  const nextPerson = useCallback(() => {
    moveTo(getAdjacentPersonPosition(availableEntries, position, 'next', now));
  }, [availableEntries, moveTo, now, position]);

  const previousPerson = useCallback(() => {
    const previous = getAdjacentPersonPosition(availableEntries, position, 'previous', now);
    if (previous) setPosition(previous);
  }, [availableEntries, now, moveTo, position]);

  return {
    entries: availableEntries,
    currentEntry,
    currentItem,
    activeItems,
    position,
    nextItem,
    previousItem,
    nextPerson,
    previousPerson,
  };
}
