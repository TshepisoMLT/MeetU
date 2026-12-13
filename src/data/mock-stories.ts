import type { StoryPreview } from '@/features/stories/types';
import { demoUsers } from './mock-data';

export const mockStories: StoryPreview[] = [
  { id: 'story-1', author: demoUsers[2], hasUnseen: true, isMuted: false },
  { id: 'story-2', author: demoUsers[5], hasUnseen: false, isMuted: false },
  { id: 'story-3', author: demoUsers[1], hasUnseen: true, isMuted: false },
  { id: 'story-4', author: demoUsers[7], hasUnseen: false, isMuted: false },
  { id: 'story-5', author: demoUsers[0], hasUnseen: true, isMuted: true },
  { id: 'story-6', author: demoUsers[9], hasUnseen: false, isMuted: true },
  { id: 'story-7', author: demoUsers[4], hasUnseen: true, isMuted: false },
  { id: 'story-8', author: demoUsers[12], hasUnseen: false, isMuted: false },
  { id: 'story-9', author: demoUsers[16], hasUnseen: true, isMuted: false },
  { id: 'story-10', author: demoUsers[18], hasUnseen: false, isMuted: true },
];
