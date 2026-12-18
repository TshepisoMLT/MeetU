export type CommentRecord = {
  id: string;
  postId: string;
  authorId: string;
  text: string;
  createdAt: string;
  likeCount: number;
  likedByCurrentUser: boolean;
};
