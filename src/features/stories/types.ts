import type { User } from '@/types/models';

export type StoryTextAlignment = 'left' | 'center' | 'right';
export type StoryTextStyle = 'regular' | 'medium' | 'bold';
export type StoryTextColor = 'light' | 'dark';

export type StoryTextOverlay = {
  id: string;
  text: string;
  x: number;
  y: number;
  alignment: StoryTextAlignment;
  style: StoryTextStyle;
  color: StoryTextColor;
};

export type StoryAuthorPreview = Pick<User, 'id' | 'username' | 'displayName' | 'avatarUrl'>;

export type StoryItemBase = {
  id: string;
  publishedAt: string;
  expiresAt: string;
  caption?: string;
  textOverlays?: StoryTextOverlay[];
};

export type ImageStoryItem = StoryItemBase & {
  type: 'image';
  uri: string;
  alt?: string;
};

export type VideoStoryItem = StoryItemBase & {
  type: 'video';
  uri: string;
  durationMs: number;
};

export type TextStoryItem = StoryItemBase & {
  type: 'text';
  text: string;
  textStyle?: StoryTextStyle;
  alignment?: StoryTextAlignment;
};

export type StoryItem = ImageStoryItem | VideoStoryItem | TextStoryItem;

export type StorySequence = {
  id: string;
  userId: string;
  createdAt?: string;
  updatedAt?: string;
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
