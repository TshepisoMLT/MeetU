import imageFixtures from './image-posts.json';
import textFixtures from './text-posts.json';
import videoFixtures from './video-posts.json';
import type { CommentRecord } from '@/features/feed/types/comment';
import type { ImagePostRecord, Post, TextPostRecord, VideoPostRecord } from '@/features/feed/types/post';
import { dummyComments } from './comments';

type RawPost<T> = Omit<T, 'comments'> & { commentIds: string[] };

const commentsById = new Map<string, CommentRecord>(
  dummyComments.map((comment): [string, CommentRecord] => [comment.id, comment]),
);

function attachComments<T extends { commentIds: string[]; engagement: { likes: number; reposts: number; comments: number } }>(
  raw: T,
): Omit<T, 'commentIds'> & { comments: CommentRecord[] } {
  const { commentIds, ...post } = raw;
  const comments = commentIds.map((commentId) => {
    const comment = commentsById.get(commentId);
    if (!comment) throw new Error(`Missing dummy comment: ${commentId}`);
    return comment;
  });

  return {
    ...post,
    comments,
    engagement: { ...post.engagement, comments: comments.length },
  };
}

export const dummyTextPosts = (textFixtures as unknown as RawPost<TextPostRecord>[])
  .map((post) => attachComments(post) as TextPostRecord);

export const dummyImagePosts = (imageFixtures as unknown as RawPost<ImagePostRecord>[])
  .map((post) => attachComments(post) as ImagePostRecord);

export const dummyVideoPosts = (videoFixtures as unknown as RawPost<VideoPostRecord>[])
  .map((post) => attachComments(post) as VideoPostRecord);

/** Combined, chronological feed source. Add fixtures here without changing the feed UI. */
export const dummyPosts: Post[] = [
  ...dummyTextPosts,
  ...dummyImagePosts,
  ...dummyVideoPosts,
].sort((a, b) => Date.parse(b.createdAt) - Date.parse(a.createdAt));

const postsById = new Map(dummyPosts.map((post) => [post.id, post]));

export function getDummyPostById(postId: string): Post | undefined {
  return postsById.get(postId);
}
