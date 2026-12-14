import AsyncStorage from '@react-native-async-storage/async-storage';

import { EMPTY_STORY_DRAFT, STORY_CREATION_LIMITS, type StoryDraft, type StoryDraftItem } from '../types';
import type { StoryTextAlignment, StoryTextStyle } from '@/features/stories/types';
import { deleteStoryMedia, persistStoryMedia } from './media-storage';
import { validateStoryDraftItem } from './media-validation';

const DRAFT_STORAGE_KEY = 'meetu:stories:draft:v1';
const TEXT_DRAFT_STORAGE_KEY = 'meetu:stories:text-draft:v1';
const SEQUENCES_STORAGE_KEY = 'meetu:stories:local-sequences:v1';

function createStoryDraftId(): string {
  return `story-draft-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

export type StoryTextDraft = { text: string; alignment: StoryTextAlignment; textStyle: StoryTextStyle };

export async function getStoryDraft(): Promise<StoryDraft> {
  const raw = await AsyncStorage.getItem(DRAFT_STORAGE_KEY);
  if (!raw) return EMPTY_STORY_DRAFT;
  try {
    const parsed = JSON.parse(raw) as StoryDraft;
    return parsed && Array.isArray(parsed.items) ? parsed : EMPTY_STORY_DRAFT;
  } catch {
    return EMPTY_STORY_DRAFT;
  }
}

export async function saveStoryDraft(draft: StoryDraft): Promise<void> {
  await AsyncStorage.setItem(DRAFT_STORAGE_KEY, JSON.stringify(draft));
}

export async function appendStoryDraftItems(items: StoryDraftItem[]): Promise<StoryDraft> {
  const current = await getStoryDraft();
  if (current.items.length + items.length > STORY_CREATION_LIMITS.maxItems) {
    throw new Error(`A story sequence can contain up to ${STORY_CREATION_LIMITS.maxItems} items. Remove an item before adding more.`);
  }

  const persistedItems: StoryDraftItem[] = [];
  try {
    for (const item of items) {
      const validation = validateStoryDraftItem(item);
      if (!validation.valid) throw new Error(validation.reason);
      if (item.type === 'text') {
        persistedItems.push(item);
      } else {
        const stored = await persistStoryMedia(item.uri, item.id, item.mimeType, item.type);
        const persisted = { ...item, uri: stored.uri, fileSize: stored.fileSize ?? item.fileSize };
        const persistedValidation = validateStoryDraftItem(persisted, true);
        if (!persistedValidation.valid) throw new Error(persistedValidation.reason);
        persistedItems.push(persisted);
      }
    }

    const next: StoryDraft = {
      ...current,
      id: current.items.length === 0 ? createStoryDraftId() : current.id,
      updatedAt: new Date().toISOString(),
      items: [...current.items, ...persistedItems],
    };
    await saveStoryDraft(next);
    return next;
  } catch (error) {
    await Promise.all(persistedItems.filter((item) => item.type !== 'text').map((item) => deleteStoryMedia(item.uri)));
    throw error;
  }
}

export async function clearStoryDraft(deleteMedia = false): Promise<void> {
  const current = deleteMedia ? await getStoryDraft() : null;
  await AsyncStorage.multiRemove([DRAFT_STORAGE_KEY, TEXT_DRAFT_STORAGE_KEY]);
  if (current) {
    await Promise.allSettled(current.items.filter((item) => item.type !== 'text').map((item) => deleteStoryMedia(item.uri)));
  }
}

export async function getTextStoryDraft(): Promise<StoryTextDraft | null> {
  const raw = await AsyncStorage.getItem(TEXT_DRAFT_STORAGE_KEY);
  if (!raw) return null;
  try { return JSON.parse(raw) as StoryTextDraft; } catch { return null; }
}

export async function saveTextStoryDraft(draft: StoryTextDraft): Promise<void> {
  await AsyncStorage.setItem(TEXT_DRAFT_STORAGE_KEY, JSON.stringify(draft));
}

export async function clearTextStoryDraft(): Promise<void> {
  await AsyncStorage.removeItem(TEXT_DRAFT_STORAGE_KEY);
}

export async function getLocalStorySequences<T>(): Promise<T[]> {
  const raw = await AsyncStorage.getItem(SEQUENCES_STORAGE_KEY);
  if (!raw) return [];
  try {
    const parsed: unknown = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as T[]) : [];
  } catch {
    return [];
  }
}

export async function saveLocalStorySequences<T>(sequences: T[]): Promise<void> {
  await AsyncStorage.setItem(SEQUENCES_STORAGE_KEY, JSON.stringify(sequences));
}
