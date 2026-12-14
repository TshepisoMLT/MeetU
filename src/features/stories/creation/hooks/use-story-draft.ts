import { useCallback, useState } from 'react';
import { useFocusEffect } from 'expo-router';

import { getStoryDraft, saveStoryDraft } from '../services/draft-storage';
import { deleteStoryMedia } from '../services/media-storage';
import type { StoryDraft, StoryDraftItem } from '../types';

export function useStoryDraft() {
  const [draft, setDraft] = useState<StoryDraft | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [saveError, setSaveError] = useState<string | null>(null);

  useFocusEffect(useCallback(() => {
    let active = true;
    setIsLoading(true);
    getStoryDraft()
      .then((value) => { if (active) setDraft(value); })
      .catch(() => { if (active) setSaveError('Your draft could not be loaded.'); })
      .finally(() => { if (active) setIsLoading(false); });
    return () => { active = false; };
  }, []));

  const commit = useCallback(async (next: StoryDraft): Promise<boolean> => {
    try {
      await saveStoryDraft(next);
      setDraft(next);
      setSaveError(null);
      return true;
    } catch {
      setSaveError('Your changes could not be saved on this device.');
      return false;
    }
  }, []);

  const addItems = useCallback(async (items: StoryDraftItem[]) => {
    const current = draft ?? await getStoryDraft();
    if (current.items.length + items.length > 10) throw new Error('A story sequence can contain up to 10 items.');
    await commit({ ...current, updatedAt: new Date().toISOString(), items: [...current.items, ...items] });
  }, [commit, draft]);

  const updateItem = useCallback(async (id: string, update: (item: StoryDraftItem) => StoryDraftItem) => {
    const current = draft ?? await getStoryDraft();
    await commit({
      ...current, updatedAt: new Date().toISOString(),
      items: current.items.map((item) => item.id === id ? update(item) : item),
    });
  }, [commit, draft]);

  const removeItem = useCallback(async (id: string) => {
    const current = draft ?? await getStoryDraft();
    const removed = current.items.find((item) => item.id === id);
    const next = { ...current, updatedAt: new Date().toISOString(), items: current.items.filter((item) => item.id !== id) };
    const saved = await commit(next);
    if (saved && removed && removed.type !== 'text') await deleteStoryMedia(removed.uri);
  }, [commit, draft]);

  const moveItem = useCallback(async (id: string, direction: -1 | 1) => {
    const current = draft ?? await getStoryDraft();
    const index = current.items.findIndex((item) => item.id === id);
    const target = index + direction;
    if (index < 0 || target < 0 || target >= current.items.length) return;
    const items = [...current.items];
    [items[index], items[target]] = [items[target], items[index]];
    await commit({ ...current, updatedAt: new Date().toISOString(), items });
  }, [commit, draft]);

  return { draft, isLoading, saveError, addItems, updateItem, removeItem, moveItem };
}
