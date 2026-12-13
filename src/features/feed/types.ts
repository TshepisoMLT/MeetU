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

/** Canonical feed record: author identity is stored as an ID, not a copied profile. */
export type PostEngagementRecord = {
  id: string;
  authorId: string;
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

/** Hydrated view model passed to the existing post presentation components. */
export type PostEngagementData = PostEngagementRecord & { author: User };

export type TextPostRecord = PostEngagementRecord & { text: string };
export type TextPostData = PostEngagementData & { text: string };

export type PostImage = {
  id: string;
  uri: string;
  width?: number;
  height?: number;
  accessibilityLabel?: string;
};

export type ImagePostRecord = PostEngagementRecord & {
  caption?: string | null;
  images: PostImage[];
};
export type ImagePostData = PostEngagementData & {
  caption?: string | null;
  images: PostImage[];
};

export type VideoPostRecord = PostEngagementRecord & {
  caption?: string | null;
  video: {
    uri: string;
    accessibilityLabel: string;
    duration: number;
  };
};
export type VideoPostData = PostEngagementData & {
  caption?: string | null;
  video: {
    uri: string;
    accessibilityLabel: string;
    duration: number;
  };
};

export type FeedPostRecord =
  | { type: 'text'; post: TextPostRecord }
  | { type: 'image'; post: ImagePostRecord }
  | { type: 'video'; post: VideoPostRecord };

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
