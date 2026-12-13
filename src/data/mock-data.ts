import type { ImagePostData, TextPostData, VideoPostData } from '@/features/feed/types';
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

export const mockImagePost: ImagePostData = {
  id: 'post-image-1',
  author: mockTextPost.author,
  caption: 'A little weekend escape with good company. 🌿\n\nCollecting moments, not things. ❤️',
  images: [
    { id: 'image-1', uri: 'https://images.unsplash.com/photo-1500530855697-b586d89ba3ee?w=1200', width: 1200, height: 900, accessibilityLabel: 'Mountain landscape' },
    { id: 'image-2', uri: 'https://images.unsplash.com/photo-1470770841072-f978cf4d019e?w=900', width: 900, height: 1200, accessibilityLabel: 'Lake and mountains' },
    { id: 'image-3', uri: 'https://images.unsplash.com/photo-1441974231531-c6227db76b6e?w=900', width: 900, height: 1200, accessibilityLabel: 'Forest path' },
    { id: 'image-4', uri: 'https://images.unsplash.com/photo-1470252649378-9c29740c9fa8?w=900', width: 900, height: 1200, accessibilityLabel: 'Sunrise over hills' },
    { id: 'image-5', uri: 'https://images.unsplash.com/photo-1501785888041-af3ef285b470?w=900', width: 900, height: 1200, accessibilityLabel: 'Alpine lake' },
  ],
  createdAt: '2026-12-13T08:00:00.000Z',
  likeCount: 245,
  repostCount: 32,
  commentCount: 127,
  likedByCurrentUser: true,
  repostedByCurrentUser: false,
  bookmarkedByCurrentUser: false,
  likes: mockTextPost.likes,
  latestComment: mockTextPost.latestComment,
};

export const mockVideoPosts: VideoPostData[] = [
  {
    id: 'post-video-1',
    author: {
      id: 'user-kamo',
      username: 'kamo.creates',
      displayName: 'Kamo Molefe',
      avatarUrl: 'https://i.pravatar.cc/160?img=25',
    },
    createdAt: '2026-12-13T07:10:00.000Z',
    caption: 'A little reminder that there is beauty in the details. 🎬',
    video: {
      uri: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4',
      accessibilityLabel: 'Big Buck Bunny animated short film',
    },
    likeCount: 186,
    repostCount: 24,
    commentCount: 31,
    likedByCurrentUser: false,
    repostedByCurrentUser: false,
    bookmarkedByCurrentUser: false,
    likes: [
      { id: 'video-like-1', username: 'Thabo_97', avatarUrl: users[3].avatarUrl },
      { id: 'video-like-2', username: 'neo_kay', avatarUrl: users[1].avatarUrl },
      { id: 'video-like-3', username: 'lerato.d', avatarUrl: users[2].avatarUrl },
    ],
    latestComment: comment('video-comment-1', users[1], 'The animation is still so good 😂', '24m ago', 3),
  },
  {
    id: 'post-video-2',
    author: {
      id: 'user-amara',
      username: 'amara.jpg',
      displayName: 'Amara Nkosi',
      avatarUrl: users[4].avatarUrl,
    },
    createdAt: '2026-12-12T15:25:00.000Z',
    caption: null,
    video: {
      uri: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ElephantsDream.mp4',
      accessibilityLabel: 'Elephants Dream animated short film',
    },
    likeCount: 74,
    repostCount: 8,
    commentCount: 12,
    likedByCurrentUser: true,
    repostedByCurrentUser: false,
    bookmarkedByCurrentUser: false,
    likes: demoLikes,
    latestComment: comment('video-comment-2', users[5], 'No caption needed for this one. 👏', '1h ago', 1),
  },
];
