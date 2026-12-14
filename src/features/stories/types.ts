import type { User } from '@/types/models';

export type StoryItemType = 'image' | 'video' | 'text';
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

type PublishedStoryItemBase = {
  id: string;
  sequenceId: string;
  publishedAt: string;
  expiresAt: string;
  caption?: string;
  textOverlays?: StoryTextOverlay[];
};

export type StoryItem =
  | (PublishedStoryItemBase & { type: 'image'; mediaUri: string })
  | (PublishedStoryItemBase & { type: 'video'; mediaUri: string; duration: number })
  | (PublishedStoryItemBase & { type: 'text'; text: string; textStyle: StoryTextStyle; alignment: StoryTextAlignment });

export type StorySequence = {
  id: string;
  authorId: string;
  createdAt: string;
  updatedAt: string;
  items: StoryItem[];
  publishedDraftIds?: string[];
};

export type StoryPreview = {
  id: string;
  author: User;
  hasUnseen: boolean;
  isMuted: boolean;
  sequenceId?: string;
};
