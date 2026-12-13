import type { CommentRecord } from '@/types/comment';
import type { Post } from '@/types/post';
import type { User } from '@/types/models';
import type {
  FeedPost,
  FeedPostRecord,
  ImagePostData,
  PostComment,
  PostEngagementData,
  PostLike,
  TextPostData,
  VideoPostData,
} from '@/features/feed/types';
import {
  dummyImagePosts,
  dummyPosts,
  dummyTextPosts,
  dummyUsers,
  dummyVideoPosts,
  getDummyUserById,
} from '@/data/dummy';

export { dummyUsers as demoUsers };
export const currentUser: User = {
  id: 'current-user',
  username: 'meetu_user',
  displayName: 'MeetU User',
  avatarUrl: null,
};

export const mockTextPosts = dummyTextPosts;
export const mockImagePosts = dummyImagePosts;
export const mockVideoPosts = dummyVideoPosts;

function hydrateComment(comment: CommentRecord): PostComment {
  const author = getDummyUserById(comment.authorId);
  if (!author) throw new Error(`Missing dummy comment author: ${comment.authorId}`);
  return {
    id: comment.id,
    author,
    text: comment.text,
    createdAt: comment.createdAt,
    likeCount: comment.likeCount,
    likedByCurrentUser: comment.likedByCurrentUser,
  };
}

function hydratePost(post: Post): PostEngagementData {
  const author = getDummyUserById(post.authorId);
  if (!author) throw new Error(`Missing dummy post author: ${post.authorId}`);

  const comments = post.comments.map(hydrateComment);
  const likes: PostLike[] = dummyUsers.slice(1, 4).map((user) => ({
    id: `like-${post.id}-${user.id}`,
    username: user.username,
    avatarUrl: user.avatarUrl,
  }));

  return {
    id: post.id,
    author,
    createdAt: post.createdAt,
    likeCount: post.engagement.likes,
    repostCount: post.engagement.reposts,
    commentCount: comments.length,
    likedByCurrentUser: post.isLiked,
    repostedByCurrentUser: post.isReposted,
    bookmarkedByCurrentUser: post.isBookmarked,
    likes,
    comments,
    latestComment: comments.at(-1) ?? null,
  };
}

/** Compatibility adapter for the existing feed renderer and post presentation components. */
export const mockFeedPosts: FeedPostRecord[] = dummyPosts.map((post) => {
  switch (post.type) {
    case 'text':
      return { type: 'text', post };
    case 'image':
      return { type: 'image', post };
    case 'video':
      return { type: 'video', post };
  }
});

export function hydrateFeedPost(record: FeedPostRecord): FeedPost {
  const shared = hydratePost(record.post);
  switch (record.type) {
    case 'text':
      return { type: 'text', post: { ...shared, text: record.post.text } as TextPostData };
    case 'image': {
      const images = record.post.images.map((image) => ({
        id: image.id,
        uri: image.uri,
        width: image.width,
        height: image.height,
        accessibilityLabel: image.alt,
      }));
      return {
        type: 'image',
        post: { ...shared, caption: record.post.caption, images } as ImagePostData,
      };
    }
    case 'video':
      return {
        type: 'video',
        post: { ...shared, caption: record.post.caption, video: record.post.video } as VideoPostData,
      };
  }
}
