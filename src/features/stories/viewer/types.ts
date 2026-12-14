import type { StoryAuthorPreview, StoryItem, StorySequence } from '../types';

export type StoryViewerEntry = {
  sequence: StorySequence;
  author: StoryAuthorPreview;
};

export type StoryViewerPosition = {
  sequenceIndex: number;
  itemIndex: number;
};

export type StoryLiker = Pick<StoryAuthorPreview, 'id' | 'username' | 'displayName' | 'avatarUrl'>;

export type StoryReplyRequest = {
  recipientId: string;
  sequenceId: string;
  storyItemId: string;
  text: string;
};

export type StoryReplyResult = {
  conversationId: string;
};
