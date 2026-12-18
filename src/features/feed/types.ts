import type { CommentRecord } from '@/features/feed/types/comment';
import type { ImagePostRecord, Post, TextPostRecord, VideoPostRecord } from '@/features/feed/types/post';
import type { User } from '@/types/models';

export type PostComment = Omit<CommentRecord, 'authorId' | 'postId'> & { author: User };

export type PostLike = {
  id: string;
  username: string;
  avatarUrl: string | null;
};

export type PostEngagementData = {
  id: string;
  author: User;
  createdAt: string;
  likeCount: number;
  repostCount: number;
  commentCount: number;
  likedByCurrentUser: boolean;
  repostedByCurrentUser: boolean;
  bookmarkedByCurrentUser: boolean;
  likes: PostLike[];
  comments: PostComment[];
  latestComment: PostComment | null;
};

export type TextPostData = PostEngagementData & { text: string };
export type PostImage = ImagePostData['images'][number];
export type ImagePostData = PostEngagementData & {
  caption: string;
  images: {
    id: string;
    uri: string;
    width: number;
    height: number;
    accessibilityLabel: string;
  }[];
};
export type VideoPostData = PostEngagementData & {
  caption: string;
  video: {
    id: string;
    uri: string;
    duration: number;
    accessibilityLabel: string;
  };
};

export type FeedPostRecord =
  | { type: 'text'; post: Extract<Post, { type: 'text' }> }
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

export type { ImagePostRecord, TextPostRecord, VideoPostRecord };
