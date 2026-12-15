import type { StoryTextAlignment, StoryTextOverlay, StoryTextStyle } from '@/features/stories/types';

type DraftItemBase = {
  id: string;
  caption: string;
  textOverlays: StoryTextOverlay[];
};

export type StoryDraftImageItem = DraftItemBase & {
  type: 'image';
  uri: string;
  mimeType: string | null;
  fileSize: number | null;
};

export type StoryDraftVideoItem = DraftItemBase & {
  type: 'video';
  uri: string;
  mimeType: string | null;
  fileSize: number | null;
  duration: number;
};

export type StoryDraftTextItem = DraftItemBase & {
  type: 'text';
  text: string;
  textStyle: StoryTextStyle;
  alignment: StoryTextAlignment;
};

export type StoryDraftItem = StoryDraftImageItem | StoryDraftVideoItem | StoryDraftTextItem;

export type StoryDraft = {
  id: string;
  updatedAt: string;
  items: StoryDraftItem[];
};

export const EMPTY_STORY_DRAFT: StoryDraft = {
  id: 'story-draft-active',
  updatedAt: new Date(0).toISOString(),
  items: [],
};

export const STORY_CREATION_LIMITS = {
  maxItems: 10,
  maxVideoDurationSeconds: 60,
  maxMediaBytes: 100 * 1024 * 1024,
  storyLifetimeHours: 24,
} as const;
