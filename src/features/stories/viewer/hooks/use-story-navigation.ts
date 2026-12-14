import { useCallback, useEffect, useMemo, useState } from 'react';

import { getActiveStoryItems } from '../../utils/story-ordering';
import { getAvailableViewerEntries } from '../utils/navigation';
import type { StoryViewerEntry } from '../types';

type StoryPosition = { sequenceId: string; itemId: string };

type UseStoryNavigationOptions = {
  entries: StoryViewerEntry[];
  initialSequenceId?: string;
  onClose: () => void;
};

export function useStoryNavigation({ entries, initialSequenceId, onClose }: UseStoryNavigationOptions) {
  const initialEntry = entries.find((entry) => entry.sequence.id === initialSequenceId) ?? entries[0];
  const [position, setPosition] = useState<StoryPosition>(() => {
    const firstItem = initialEntry ? getActiveStoryItems(initialEntry.sequence)[0] : undefined;
    return { sequenceId: initialEntry?.sequence.id ?? '', itemId: firstItem?.id ?? '' };
  });
  const [now, setNow] = useState(() => new Date());

  useEffect(() => {
    const interval = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(interval);
  }, []);

  const availableEntries = useMemo(() => getAvailableViewerEntries(entries, now), [entries, now]);
  const selectedOriginalIndex = entries.findIndex((entry) => entry.sequence.id === position.sequenceId);
  const selectedEntry = availableEntries.find((entry) => entry.sequence.id === position.sequenceId) ?? null;
  const selectedItems = useMemo(
    () => selectedEntry ? getActiveStoryItems(selectedEntry.sequence, now) : [],
    [now, selectedEntry],
  );
  const originalSequence = entries.find((entry) => entry.sequence.id === position.sequenceId)?.sequence;
  const originalItemIndex = originalSequence?.items.findIndex((item) => item.id === position.itemId) ?? -1;
  const selectedItem = selectedItems.find((item) => item.id === position.itemId)
    ?? selectedItems.find((item) => {
      const index = selectedEntry?.sequence.items.findIndex((candidate) => candidate.id === item.id) ?? -1;
      return index > originalItemIndex;
    })
    ?? null;

  const nextEntryAfterSelection = availableEntries.find((entry) =>
    entries.findIndex((candidate) => candidate.sequence.id === entry.sequence.id) > selectedOriginalIndex,
  ) ?? null;
  const currentEntry = selectedItem ? selectedEntry : nextEntryAfterSelection;
  const activeItems = useMemo(() => {
    if (!currentEntry) return [];
    return currentEntry.sequence.id === selectedEntry?.sequence.id
      ? selectedItems
      : getActiveStoryItems(currentEntry.sequence, now);
  }, [currentEntry, now, selectedEntry, selectedItems]);
  const currentItem = selectedItem && currentEntry?.sequence.id === selectedEntry?.sequence.id
    ? selectedItem
    : activeItems[0] ?? null;

  useEffect(() => {
    if (!currentEntry || !currentItem) onClose();
  }, [currentEntry, currentItem, onClose]);

  const openPosition = useCallback((entry: StoryViewerEntry, itemId: string) => {
    setPosition({ sequenceId: entry.sequence.id, itemId });
  }, []);

  const nextItem = useCallback(() => {
    if (!currentEntry || !currentItem) return;
    const currentIndex = activeItems.findIndex((item) => item.id === currentItem.id);
    const next = activeItems[currentIndex + 1];
    if (next) {
      openPosition(currentEntry, next.id);
      return;
    }
    const currentOrderIndex = entries.findIndex((entry) => entry.sequence.id === currentEntry.sequence.id);
    const nextEntry = availableEntries.find((entry) =>
      entries.findIndex((candidate) => candidate.sequence.id === entry.sequence.id) > currentOrderIndex,
    );
    const firstItem = nextEntry ? getActiveStoryItems(nextEntry.sequence, now)[0] : undefined;
    if (nextEntry && firstItem) openPosition(nextEntry, firstItem.id);
    else onClose();
  }, [activeItems, availableEntries, currentEntry, currentItem, entries, now, onClose, openPosition]);

  const previousItem = useCallback(() => {
    if (!currentEntry || !currentItem) return;
    const currentIndex = activeItems.findIndex((item) => item.id === currentItem.id);
    const previous = activeItems[currentIndex - 1];
    if (previous) {
      openPosition(currentEntry, previous.id);
      return;
    }
    const currentOrderIndex = entries.findIndex((entry) => entry.sequence.id === currentEntry.sequence.id);
    for (let index = currentOrderIndex - 1; index >= 0; index -= 1) {
      const previousEntry = availableEntries.find((entry) => entry.sequence.id === entries[index].sequence.id);
      if (!previousEntry) continue;
      const previousItems = getActiveStoryItems(previousEntry.sequence, now);
      const lastItem = previousItems[previousItems.length - 1];
      if (lastItem) {
        openPosition(previousEntry, lastItem.id);
        return;
      }
    }
  }, [activeItems, availableEntries, currentEntry, currentItem, entries, now, openPosition]);

  const nextPerson = useCallback(() => {
    if (!currentEntry) return;
    const currentOrderIndex = entries.findIndex((entry) => entry.sequence.id === currentEntry.sequence.id);
    const nextEntry = availableEntries.find((entry) =>
      entries.findIndex((candidate) => candidate.sequence.id === entry.sequence.id) > currentOrderIndex,
    );
    const firstItem = nextEntry ? getActiveStoryItems(nextEntry.sequence, now)[0] : undefined;
    if (nextEntry && firstItem) openPosition(nextEntry, firstItem.id);
    else onClose();
  }, [availableEntries, currentEntry, entries, now, onClose, openPosition]);

  const previousPerson = useCallback(() => {
    if (!currentEntry) return;
    const currentOrderIndex = entries.findIndex((entry) => entry.sequence.id === currentEntry.sequence.id);
    for (let index = currentOrderIndex - 1; index >= 0; index -= 1) {
      const previousEntry = availableEntries.find((entry) => entry.sequence.id === entries[index].sequence.id);
      const firstItem = previousEntry ? getActiveStoryItems(previousEntry.sequence, now)[0] : undefined;
      if (previousEntry && firstItem) {
        openPosition(previousEntry, firstItem.id);
        return;
      }
    }
  }, [availableEntries, currentEntry, entries, now, openPosition]);

  return { currentEntry, currentItem, activeItems, nextItem, previousItem, nextPerson, previousPerson };
}
