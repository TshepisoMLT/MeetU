import type { User } from '@/types/models';

export type StoryPreview = {
  id: string;
  author: User;
  hasUnseen: boolean;
  isMuted: boolean;
};
