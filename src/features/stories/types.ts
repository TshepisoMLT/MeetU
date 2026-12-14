import type { User } from '@/types/models';

export type StoryItemBase = {
  id: string;
  publishedAt: string;
  expiresAt: string;
};

export type ImageStoryItem = StoryItemBase & {
  type: 'image';
  uri: string;
  alt: string;
};

export type VideoStoryItem = StoryItemBase & {
  type: 'video';
  uri: string;
  durationMs: number;
};

export type TextStoryItem = StoryItemBase & {
  type: 'text';
  text: string;
};

export type StoryItem = ImageStoryItem | VideoStoryItem | TextStoryItem;

export type StorySequence = {
  id: string;
  userId: string;
  items: StoryItem[];
};

export type StoryPreview = {
  id: string;
  sequenceId: string;
  author: User;
  hasUnseen: boolean;
  isMuted: boolean;
  activeItemCount: number;
};

export type StoryCreationAction = 'camera' | 'gallery' | 'text';

export type StoryCreationDestination =
  | { action: 'camera'; pathname: '/story/create/camera' }
  | { action: 'gallery'; pathname: '/story/create/gallery' }
  | { action: 'text'; pathname: '/story/create/text' };
