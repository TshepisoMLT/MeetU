import type { User } from '@/types/models';

export type PostComment = {
  id: string;
  author: User;
  text: string;
  createdAt: string;
  likeCount: number;
  likedByCurrentUser?: boolean;
};

export type PostLike = {
  id: string;
  username: string;
  avatarUrl: string | null;
};

export type PostEngagementData = {
  id: string;
  authorId: string;
  author: User;
  createdAt: string;
  likeCount: number;
  repostCount: number;
  commentCount: number;
  likedByCurrentUser: boolean;
  repostedByCurrentUser: boolean;
  bookmarkedByCurrentUser: boolean;
  likes: PostLike[];
  latestComment: PostComment | null;
};

export type TextPostData = PostEngagementData & { text: string };

export type PostImage = {
  id: string;
  uri: string;
  width?: number;
  height?: number;
  accessibilityLabel?: string;
};

export type ImagePostData = PostEngagementData & {
  caption?: string | null;
  images: PostImage[];
};

export type VideoPostData = PostEngagementData & {
  caption?: string | null;
  video: {
    uri: string;
    accessibilityLabel: string;
    /** Duration in seconds from the verified demo asset metadata. */
    duration: number;
  };
};

export type FeedPost =
  | { type: 'text'; post: TextPostData }
  | { type: 'image'; post: ImagePostData }
  | { type: 'video'; post: VideoPostData };

export type FeedPage = {
  items: FeedPost[];
  nextCursor: string | null;
  hasMore: boolean;
};

export type FeedPageRequest = {
  cursor?: string | null;
  pageSize: number;
};

export interface FeedDataSource {
  getPage(request: FeedPageRequest): Promise<FeedPage>;
}
