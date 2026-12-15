import { File } from 'expo-file-system';

import { STORY_CREATION_LIMITS, type StoryDraftItem } from '../types';

export type MediaValidationResult = { valid: true } | { valid: false; reason: string };

export function validateStoryDraftItem(item: StoryDraftItem, requirePersistedMedia = false): MediaValidationResult {
  if (item.type === 'text') {
    return item.text.trim().length > 0
      ? { valid: true }
      : { valid: false, reason: 'Text stories cannot be empty.' };
  }

  if (!item.uri || !/^(file|content|ph|assets-library):\/\//i.test(item.uri)) {
    return { valid: false, reason: 'This media file is unavailable. Select it again.' };
  }

  if (item.fileSize !== null && item.fileSize > STORY_CREATION_LIMITS.maxMediaBytes) {
    return { valid: false, reason: 'Each story item must be smaller than 100 MB.' };
  }

  if (requirePersistedMedia) {
    const file = new File(item.uri);
    if (!file.exists) return { valid: false, reason: 'This media file is no longer available. Select it again.' };
    if (file.size !== null && file.size > STORY_CREATION_LIMITS.maxMediaBytes) {
      return { valid: false, reason: 'Each story item must be smaller than 100 MB.' };
    }
  }

  if (item.type === 'image' && item.mimeType && !item.mimeType.startsWith('image/')) {
    return { valid: false, reason: 'Only image files can be added as image stories.' };
  }

  if (item.type === 'video') {
    if (item.mimeType && !item.mimeType.startsWith('video/')) {
      return { valid: false, reason: 'Only video files can be added as video stories.' };
    }
    if (!Number.isFinite(item.duration) || item.duration <= 0 || item.duration > STORY_CREATION_LIMITS.maxVideoDurationSeconds) {
      return { valid: false, reason: 'Videos must be between 1 and 60 seconds.' };
    }
  }

  return { valid: true };
}

export function validateStoryDraft(items: StoryDraftItem[], requirePersistedMedia = false): MediaValidationResult {
  if (items.length === 0) return { valid: false, reason: 'Add at least one item to your story.' };
  if (items.length > STORY_CREATION_LIMITS.maxItems) {
    return { valid: false, reason: `A story sequence can contain up to ${STORY_CREATION_LIMITS.maxItems} items.` };
  }
  for (const item of items) {
    const result = validateStoryDraftItem(item, requirePersistedMedia);
    if (!result.valid) return result;
  }
  return { valid: true };
}
