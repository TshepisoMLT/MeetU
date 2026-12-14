import type { User } from '@/types/models';

export type StoryAuthorPreview = Pick<User, 'id' | 'username' | 'displayName' | 'avatarUrl'>;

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
  author: StoryAuthorPreview;
  hasUnseen: boolean;
  isMuted: boolean;
  activeItemCount: number;
};

export type StoryCreationAction = 'camera' | 'gallery' | 'text';
