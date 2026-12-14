import * as ImagePicker from 'expo-image-picker';

import { STORY_CREATION_LIMITS, type StoryDraftImageItem, type StoryDraftItem, type StoryDraftVideoItem } from '../types';
import { validateStoryDraftItem } from './media-validation';

export type StoryMediaPickerResult =
  | { status: 'selected'; items: StoryDraftItem[] }
  | { status: 'cancelled' }
  | { status: 'denied'; canAskAgain: boolean }
  | { status: 'error'; message: string };

export async function pickStoryMedia(): Promise<StoryMediaPickerResult> {
  try {
    const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!permission.granted) return { status: 'denied', canAskAgain: permission.canAskAgain };

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images', 'videos'],
      allowsMultipleSelection: true,
      selectionLimit: STORY_CREATION_LIMITS.maxItems,
      orderedSelection: true,
      shouldDownloadFromNetwork: true,
      allowsEditing: false,
      quality: 1,
    });
    if (result.canceled || !result.assets?.length) return { status: 'cancelled' };

    const items: StoryDraftItem[] = result.assets.map((asset, index) => {
      const common = {
        id: `story-media-${Date.now()}-${index}`,
        caption: '',
        textOverlays: [],
        uri: asset.uri,
        mimeType: asset.mimeType ?? null,
        fileSize: asset.fileSize ?? null,
      };
      if (asset.type === 'video') {
        const item: StoryDraftVideoItem = {
          ...common, type: 'video', duration: Math.max(0, (asset.duration ?? 0) / 1000),
        };
        return item;
      }
      const item: StoryDraftImageItem = { ...common, type: 'image' };
      return item;
    });

    const validItems = items.filter((item) => validateStoryDraftItem(item).valid);
    if (validItems.length === 0) {
      return { status: 'error', message: 'No supported media was selected. Choose images or videos up to 60 seconds long.' };
    }
    return { status: 'selected', items: validItems };
  } catch {
    return { status: 'error', message: 'The gallery could not be opened. Please try again.' };
  }
}
