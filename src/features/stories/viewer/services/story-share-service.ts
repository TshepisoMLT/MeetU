export type StoryShareRequest = {
  sequenceId: string;
  storyItemId: string;
};

export interface StoryShareGateway {
  shareStory(request: StoryShareRequest): Promise<void>;
}

/** No privacy-aware story URL or supported share destination exists yet. */
export const unavailableStoryShareGateway: StoryShareGateway = {
  async shareStory() {
    throw new Error('Story sharing is unavailable until a privacy-aware story link is implemented.');
  },
};
