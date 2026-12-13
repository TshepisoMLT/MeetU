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

export type TextPostData = {
  id: string;
  author: User;
  text: string;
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
