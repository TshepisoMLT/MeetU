import type { CommentRecord } from './comment';

export type PostType = 'text' | 'image' | 'video';

export type PostEngagement = {
  likes: number;
  reposts: number;
  comments: number;
};

export interface BasePostRecord {
  id: string;
  type: PostType;
  authorId: string;
  createdAt: string;
  engagement: PostEngagement;
  isBookmarked: boolean;
  isLiked: boolean;
  isReposted: boolean;
  comments: CommentRecord[];
}

export type ImageAsset = {
  id: string;
  uri: string;
  width: number;
  height: number;
  alt: string;
};

export type VideoAsset = {
  id: string;
  uri: string;
  duration: number;
  accessibilityLabel: string;
};

export interface TextPostRecord extends BasePostRecord {
  type: 'text';
  text: string;
}

export interface ImagePostRecord extends BasePostRecord {
  type: 'image';
  caption: string;
  images: ImageAsset[];
}

export interface VideoPostRecord extends BasePostRecord {
  type: 'video';
  caption: string;
  video: VideoAsset;
}

export type Post = TextPostRecord | ImagePostRecord | VideoPostRecord;
