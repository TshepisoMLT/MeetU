export type StoryModerationRequest = {
  sequenceId: string;
  storyItemId: string;
  authorId: string;
};

export interface StoryModerationGateway {
  reportStory(request: StoryModerationRequest): Promise<void>;
  muteAuthor(authorId: string): Promise<void>;
}

/** Moderation and social-graph services are not implemented in this repository. */
export const unavailableStoryModerationGateway: StoryModerationGateway = {
  async reportStory() {
    throw new Error('Story reporting is unavailable until moderation services are connected.');
  },
  async muteAuthor() {
    throw new Error('Muting is unavailable until the social-graph service is connected.');
  },
};
