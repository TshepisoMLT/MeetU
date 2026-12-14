import { Directory, File, Paths } from 'expo-file-system';

import { STORY_CREATION_LIMITS } from '../types';

const storyMediaDirectory = new Directory(Paths.document, 'meetu-story-media');

export type PersistedStoryMedia = { uri: string; fileSize: number | null };

export async function persistStoryMedia(
  sourceUri: string,
  itemId: string,
  mimeType: string | null,
  mediaType: 'image' | 'video',
): Promise<PersistedStoryMedia> {
  let destination: File | null = null;
  try {
    if (!storyMediaDirectory.exists) storyMediaDirectory.create({ intermediates: true });
    const source = new File(sourceUri);
    if (source.size !== null && source.size > STORY_CREATION_LIMITS.maxMediaBytes) {
      throw new Error('Each story item must be smaller than 100 MB.');
    }

    const rawExtension = mimeType?.split('/')[1]?.split(';')[0];
    const extension = (rawExtension?.replace(/[^a-z0-9]/gi, '') || (mediaType === 'video' ? 'mp4' : 'jpg')).toLowerCase();
    const safeId = itemId.replace(/[^a-z0-9-_]/gi, '-');
    destination = new File(storyMediaDirectory, `${safeId}.${extension}`);
    await source.copy(destination);

    if (!destination.exists) throw new Error('The selected media could not be copied to MeetU storage.');
    const fileSize = destination.size ?? null;
    if (fileSize !== null && fileSize > STORY_CREATION_LIMITS.maxMediaBytes) {
      destination.delete();
      throw new Error('Each story item must be smaller than 100 MB.');
    }
    return { uri: destination.uri, fileSize };
  } catch (error) {
    if (destination?.exists) destination.delete();
    throw new Error(error instanceof Error ? error.message : 'This media is unavailable. Select it again.');
  }
}

export async function deleteStoryMedia(uri: string): Promise<void> {
  if (!uri.startsWith(storyMediaDirectory.uri)) return;
  const file = new File(uri);
  if (file.exists) file.delete();
}
