import type { StoryReplyRequest, StoryReplyResult } from '../types';

export interface StoryReplyGateway {
  sendReply(request: StoryReplyRequest): Promise<StoryReplyResult>;
}

/**
 * The messaging feature is currently a placeholder in this repository.
 * This adapter deliberately fails rather than bypassing message-request/privacy rules.
 */
export const unavailableStoryReplyGateway: StoryReplyGateway = {
  async sendReply() {
    throw new Error('Story replies are unavailable until the authenticated messaging flow is implemented.');
  },
};
