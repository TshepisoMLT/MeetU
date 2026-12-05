import type { Post, User } from '@/types/models';

export const mockUsers: User[] = [
  { id: 'user-1', username: 'meetu', displayName: 'MeetU', avatarUrl: null },
];

export const mockPosts: Post[] = [
  {
    id: 'post-1',
    author: mockUsers[0],
    caption: 'Welcome to MeetU',
    createdAt: '2026-12-05T00:00:00.000Z',
  },
];
