import type { StoryPreview, StorySequence } from '@/features/stories/types';
import type { User } from '@/types/models';
import { getActiveStoryItems } from '@/features/stories/utils/story-ordering';
import { currentUser, demoUsers } from './mock-data';

const DAY = 24 * 60 * 60 * 1000;
const now = Date.parse('2026-12-14T00:00:00.000Z');

function imageItem(id: string, ageHours: number) {
  const publishedAt = new Date(now - ageHours * 60 * 60 * 1000).toISOString();
  return {
    id,
    type: 'image' as const,
    uri: 'https://images.unsplash.com/photo-1500530855697-b586d89ba3ee?auto=format&fit=crop&w=720&q=80',
    alt: 'A moment shared in a story',
    publishedAt,
    expiresAt: new Date(Date.parse(publishedAt) + DAY).toISOString(),
  };
}

function videoItem(id: string, ageHours: number) {
  const publishedAt = new Date(now - ageHours * 60 * 60 * 1000).toISOString();
  return {
    id,
    type: 'video' as const,
    uri: 'https://loremfile.dev/mp4/720p-5s.mp4',
    durationMs: 5000,
    publishedAt,
    expiresAt: new Date(Date.parse(publishedAt) + DAY).toISOString(),
  };
}

function textItem(id: string, ageHours: number) {
  const publishedAt = new Date(now - ageHours * 60 * 60 * 1000).toISOString();
  return {
    id,
    type: 'text' as const,
    text: 'A little moment worth sharing.',
    publishedAt,
    expiresAt: new Date(Date.parse(publishedAt) + DAY).toISOString(),
  };
}

const otherAuthors = demoUsers.filter((user) => user.id !== demoUsers[0].id);

export const mockCurrentUserStorySequence: StorySequence = {
  id: 'sequence-current-user',
  userId: currentUser.id,
  items: [imageItem('story-current-1', 3), textItem('story-current-2', 2)],
};

export const mockStorySequences: StorySequence[] = [
  { id: 'sequence-1', userId: otherAuthors[2].id, items: [imageItem('story-1', 2), videoItem('story-1-2', 1)] },
  { id: 'sequence-2', userId: otherAuthors[5].id, items: [imageItem('story-2', 4)] },
  { id: 'sequence-3', userId: otherAuthors[1].id, items: [textItem('story-3', 5)] },
  { id: 'sequence-4', userId: otherAuthors[7].id, items: [videoItem('story-4', 6)] },
  { id: 'sequence-5', userId: otherAuthors[0].id, items: [imageItem('story-5', 7)] },
  { id: 'sequence-6', userId: otherAuthors[9].id, items: [imageItem('story-6', 8)] },
  { id: 'sequence-7', userId: otherAuthors[4].id, items: [textItem('story-7', 9)] },
  { id: 'sequence-8', userId: otherAuthors[12].id, items: [imageItem('story-8', 10)] },
  { id: 'sequence-9', userId: otherAuthors[16].id, items: [videoItem('story-9', 11)] },
  { id: 'sequence-10', userId: otherAuthors[18].id, items: [imageItem('story-10', 12)] },
];

const userById = new Map<string, User>(otherAuthors.map((user) => [user.id, user]));
const storyState: Record<string, { hasUnseen: boolean; isMuted: boolean }> = {
  'sequence-1': { hasUnseen: true, isMuted: false },
  'sequence-2': { hasUnseen: false, isMuted: false },
  'sequence-3': { hasUnseen: true, isMuted: false },
  'sequence-4': { hasUnseen: false, isMuted: false },
  'sequence-5': { hasUnseen: true, isMuted: true },
  'sequence-6': { hasUnseen: false, isMuted: true },
  'sequence-7': { hasUnseen: true, isMuted: false },
  'sequence-8': { hasUnseen: false, isMuted: false },
  'sequence-9': { hasUnseen: true, isMuted: false },
  'sequence-10': { hasUnseen: false, isMuted: true },
};

export const mockStories: StoryPreview[] = mockStorySequences.flatMap((sequence) => {
  const activeItems = getActiveStoryItems(sequence);
  const author = userById.get(sequence.userId);
  if (activeItems.length === 0 || !author) return [];
  const state = storyState[sequence.id];
  return [{
    id: sequence.id,
    sequenceId: sequence.id,
    author,
    hasUnseen: state.hasUnseen,
    isMuted: state.isMuted,
    activeItemCount: activeItems.length,
  }];
});

const currentUserForStories: User = {
  ...currentUser,
  avatarUrl: currentUser.avatarUrl ?? demoUsers[0]?.avatarUrl ?? null,
};

export const mockCurrentUserStoryPreview: StoryPreview = {
  id: mockCurrentUserStorySequence.id,
  sequenceId: mockCurrentUserStorySequence.id,
  author: currentUserForStories,
  hasUnseen: true,
  isMuted: false,
  activeItemCount: getActiveStoryItems(mockCurrentUserStorySequence).length,
};
