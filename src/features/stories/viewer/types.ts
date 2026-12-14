import type { StoryAuthorPreview } from '../types';

export type StoryViewerEntry = {
  sequence: import('../../types').StorySequence;
  author: StoryAuthorPreview;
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
