import commentFixtures from './comments.json';
import type { CommentRecord } from '@/features/feed/types/comment';

export const dummyComments = commentFixtures as CommentRecord[];

const commentsById = new Map(dummyComments.map((comment) => [comment.id, comment]));

export function getDummyCommentById(commentId: string): CommentRecord | undefined {
  return commentsById.get(commentId);
}

export function getDummyCommentsByPostId(postId: string): CommentRecord[] {
  return dummyComments.filter((comment) => comment.postId === postId);
}
