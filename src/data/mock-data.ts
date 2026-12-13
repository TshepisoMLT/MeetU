import type { TextPostData } from '@/features/feed/types';
import type { User } from '@/types/models';

export const currentUser: User = {
  id: 'current-user',
  username: 'meetu_user',
  displayName: 'MeetU User',
  avatarUrl: null,
};

export const mockTextPost: TextPostData = {
  id: 'post-text-1',
  author: {
    id: 'user-thando',
    username: 'thando_m',
    displayName: 'Thando Mokoena',
    avatarUrl: 'https://i.pravatar.cc/160?img=47',
  },
  text: 'Beautiful afternoon exploring new places! 🌇\n\nSometimes the best moments are the simplest ones. Grateful for good friends, great weather and new experiences.\n\nLife is better when you explore. ❤️',
  createdAt: '2026-12-13T09:00:00.000Z',
  likeCount: 245,
  repostCount: 32,
  commentCount: 127,
  likedByCurrentUser: true,
  repostedByCurrentUser: false,
  bookmarkedByCurrentUser: false,
  likes: [
    { id: 'like-1', username: 'Thabo_97', avatarUrl: 'https://i.pravatar.cc/80?img=12' },
    { id: 'like-2', username: 'neo_kay', avatarUrl: 'https://i.pravatar.cc/80?img=32' },
    { id: 'like-3', username: 'lerato', avatarUrl: 'https://i.pravatar.cc/80?img=44' },
  ],
  latestComment: {
    id: 'comment-1',
    author: {
      id: 'user-neo',
      username: 'Neo_Kay',
      displayName: 'Neo Kay',
      avatarUrl: 'https://i.pravatar.cc/100?img=47',
    },
    text: 'This view is beautiful! 😍',
    createdAt: '2h ago',
    likeCount: 0,
    likedByCurrentUser: false,
  },
};
