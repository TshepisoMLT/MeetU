import type { ImagePostData, PostComment, PostEngagementData, PostLike, TextPostData, VideoPostData } from '@/features/feed/types';
import type { User } from '@/types/models';

export const currentUser: User = {
  id: 'current-user',
  username: 'meetu_user',
  displayName: 'MeetU User',
  avatarUrl: null,
};

const users: User[] = [
  { id: 'user-thando', username: 'thando_m', displayName: 'Thando Mokoena', avatarUrl: 'https://i.pravatar.cc/160?img=47' },
  { id: 'user-neo', username: 'neo_kay', displayName: 'Neo Kay', avatarUrl: 'https://i.pravatar.cc/160?img=32' },
  { id: 'user-lerato', username: 'lerato.d', displayName: 'Lerato Dlamini', avatarUrl: 'https://i.pravatar.cc/160?img=44' },
  { id: 'user-thabo', username: 'Thabo_97', displayName: 'Thabo Maseko', avatarUrl: 'https://i.pravatar.cc/160?img=12' },
  { id: 'user-amara', username: 'amara.jpg', displayName: 'Amara Nkosi', avatarUrl: 'https://i.pravatar.cc/160?img=49' },
  { id: 'user-kamo', username: 'kamo.creates', displayName: 'Kamo Molefe', avatarUrl: 'https://i.pravatar.cc/160?img=25' },
];

const demoLikes: PostLike[] = [
  { id: 'like-thabo', username: 'Thabo_97', avatarUrl: users[3].avatarUrl },
  { id: 'like-neo', username: 'neo_kay', avatarUrl: users[1].avatarUrl },
  { id: 'like-lerato', username: 'lerato.d', avatarUrl: users[2].avatarUrl },
];

function comment(id: string, author: User, text: string, createdAt: string, likeCount = 0): PostComment {
  return { id, author, text, createdAt, likeCount, likedByCurrentUser: false };
}

function engagement(
  id: string,
  author: User,
  createdAt: string,
  likeCount: number,
  repostCount: number,
  commentCount: number,
  latestComment: PostComment | null,
): PostEngagementData {
  return {
    id,
    author,
    createdAt,
    likeCount,
    repostCount,
    commentCount,
    likedByCurrentUser: false,
    repostedByCurrentUser: false,
    bookmarkedByCurrentUser: false,
    likes: demoLikes,
    latestComment,
  };
}

export const mockTextPost: TextPostData = {
  ...engagement('post-text-1', users[0], '2026-12-13T09:00:00.000Z', 245, 32, 127,
    comment('comment-1', users[1], 'This view is beautiful! 😍', '2h ago', 4)),
  text: 'Beautiful afternoon exploring new places! 🌇\n\nSometimes the best moments are the simplest ones. Grateful for good friends, great weather and new experiences.\n\nLife is better when you explore. ❤️',
};

export const mockImagePost: ImagePostData = {
  ...engagement('post-image-1', users[0], '2026-12-13T08:00:00.000Z', 245, 32, 127,
    comment('comment-image-1', users[1], 'This view is beautiful! 😍', '2h ago', 4)),
  caption: 'A little weekend escape with good company. 🌿\n\nCollecting moments, not things. ❤️',
  images: [
    { id: 'image-1', uri: 'https://images.unsplash.com/photo-1500530855697-b586d89ba3ee?w=1200', width: 1200, height: 900, accessibilityLabel: 'Mountain landscape' },
    { id: 'image-2', uri: 'https://images.unsplash.com/photo-1470770841072-f978cf4d019e?w=900', width: 900, height: 1200, accessibilityLabel: 'Lake and mountains' },
    { id: 'image-3', uri: 'https://images.unsplash.com/photo-1441974231531-c6227db76b6e?w=900', width: 900, height: 1200, accessibilityLabel: 'Forest path' },
    { id: 'image-4', uri: 'https://images.unsplash.com/photo-1470252649378-9c29740c9fa8?w=900', width: 900, height: 1200, accessibilityLabel: 'Sunrise over hills' },
    { id: 'image-5', uri: 'https://images.unsplash.com/photo-1501785888041-af3ef285b470?w=900', width: 900, height: 1200, accessibilityLabel: 'Alpine lake' },
  ],
};

const textPosts: TextPostData[] = [
  {
    ...engagement('post-text-2', users[1], '2026-12-13T07:40:00.000Z', 89, 12, 18,
      comment('comment-2', users[4], 'Needed this reminder today. 🙌', '35m ago', 2)),
    text: 'A small reminder to slow down.\n\nYou do not have to have everything figured out today. Take the next step, celebrate the little wins and give yourself room to grow. 🌱',
  },
  {
    ...engagement('post-text-3', users[2], '2026-12-13T06:15:00.000Z', 412, 54, 63,
      comment('comment-3', users[0], 'The energy in this is everything! ✨', '18m ago', 8)),
    text: 'Sunday thoughts ☀️\n\nMake time for the people who make ordinary days feel special. The catch-ups, the random laughs, the long conversations and the memories you never planned.\n\nThat is the good stuff. 🤎',
  },
  {
    ...engagement('post-text-4', users[5], '2026-12-12T19:20:00.000Z', 37, 5, 9,
      comment('comment-4', users[3], 'Keep going! Your work is inspiring.', '1h ago')),
    text: 'Finally finished a project I have been working on for weeks. It was challenging, but I learned so much along the way.\n\nBack to building. 💻',
  },
];

const imagePosts: ImagePostData[] = [
  {
    ...engagement('post-image-2', users[4], '2026-12-13T05:50:00.000Z', 168, 21, 24,
      comment('comment-image-2', users[2], 'Adding this to my travel list! 📍', '42m ago', 3)),
    caption: 'A quiet morning by the water. Sometimes this is all you need. 🌊',
    images: [
      { id: 'image-6', uri: 'https://images.unsplash.com/photo-1500375592092-40eb2168fd21?w=1400', width: 1400, height: 1000, accessibilityLabel: 'Ocean waves' },
    ],
  },
  {
    ...engagement('post-image-3', users[3], '2026-12-12T17:30:00.000Z', 96, 14, 11,
      comment('comment-image-3', users[1], 'That light is perfect 🔥', '3h ago', 1)),
    caption: 'Golden hour hits differently. 🌅',
    images: [
      { id: 'image-7', uri: 'https://images.unsplash.com/photo-1470252649378-9c29740c9fa8?w=1000', width: 1000, height: 1200, accessibilityLabel: 'Golden sunrise over hills' },
      { id: 'image-8', uri: 'https://images.unsplash.com/photo-1500534623283-312aade485b7?w=1000', width: 1000, height: 1200, accessibilityLabel: 'Open landscape' },
    ],
  },
  {
    ...engagement('post-image-4', users[5], '2026-12-12T13:10:00.000Z', 302, 41, 38,
      comment('comment-image-4', users[4], 'The colours are unreal 😍', '56m ago', 6)),
    caption: 'A few frames from a weekend outdoors. Which one is your favourite? 📷',
    images: [
      { id: 'image-9', uri: 'https://images.unsplash.com/photo-1470770841072-f978cf4d019e?w=1000', width: 1000, height: 1200, accessibilityLabel: 'Mountain lake' },
      { id: 'image-10', uri: 'https://images.unsplash.com/photo-1441974231531-c6227db76b6e?w=1000', width: 1000, height: 1200, accessibilityLabel: 'Forest trees' },
      { id: 'image-11', uri: 'https://images.unsplash.com/photo-1501785888041-af3ef285b470?w=1000', width: 1000, height: 1200, accessibilityLabel: 'Mountain lake from above' },
    ],
  },
];


export const mockVideoPosts: VideoPostData[] = [
  {
    ...engagement(
      'post-video-1',
      users[5],
      '2026-12-13T07:10:00.000Z',
      186,
      24,
      31,
      comment('video-comment-1', users[1], 'The animation is still so good 😂', '24m ago', 3),
    ),
    caption: 'A little reminder that there is beauty in the details. 🎬',
    video: {
      uri: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4',
      accessibilityLabel: 'Big Buck Bunny animated short film',
    },
  },
  {
    ...engagement(
      'post-video-2',
      users[4],
      '2026-12-12T15:25:00.000Z',
      74,
      8,
      12,
      comment('video-comment-2', users[5], 'No caption needed for this one. 👏', '1h ago', 1),
    ),
    likedByCurrentUser: true,
    caption: null,
    video: {
      uri: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ElephantsDream.mp4',
      accessibilityLabel: 'Elephants Dream animated short film',
    },
  },
];

export type DemoFeedPost =
  | { type: 'text'; post: TextPostData }
  | { type: 'image'; post: ImagePostData }
  | { type: 'video'; post: VideoPostData };

export const mockFeedPosts: DemoFeedPost[] = [
  { type: 'text', post: mockTextPost },
  { type: 'image', post: mockImagePost },
  ...textPosts.map((post) => ({ type: 'text' as const, post })),
  ...imagePosts.map((post) => ({ type: 'image' as const, post })),
  ...mockVideoPosts.map((post) => ({ type: 'video' as const, post })),
];
