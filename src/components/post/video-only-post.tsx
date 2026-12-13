import { useRef, useState, type ComponentRef } from 'react';
import { Alert, Share, TextInput, View } from 'react-native';

import { useTheme } from '@/theme';
import type { PostComment, VideoPostData } from '@/features/feed/types';

import { CommentComposer } from './comment-composer';
import { CommentPreview } from './comment-preview';
import { LikesSummary } from './likes-summary';
import { PostActions } from './post-actions';
import { PostCard } from './post-card';
import { PostHeader } from './post-header';
import { TextPostBody } from './text-post-body';
import { VideoPlayer } from './video-player';

type VideoOnlyPostProps = {
  post: VideoPostData;
  currentUser: { username: string; avatarUrl: string | null };
  onCommentSubmit?: (text: string) => Promise<void>;
};

export function VideoOnlyPost({ post, currentUser, onCommentSubmit }: VideoOnlyPostProps) {
  const { theme } = useTheme();
  const composerRef = useRef<ComponentRef<typeof TextInput>>(null);
  const [liked, setLiked] = useState(post.likedByCurrentUser);
  const [reposted, setReposted] = useState(post.repostedByCurrentUser);
  const [bookmarked, setBookmarked] = useState(post.bookmarkedByCurrentUser);
  const [likeCount, setLikeCount] = useState(post.likeCount);
  const [repostCount, setRepostCount] = useState(post.repostCount);
  const [latestComment, setLatestComment] = useState<PostComment | null>(post.latestComment);
  const [commentCount, setCommentCount] = useState(post.commentCount);
  const [commentLiked, setCommentLiked] = useState(Boolean(post.latestComment?.likedByCurrentUser));

  const handleLike = () => {
    setLiked((previous) => !previous);
    setLikeCount((count) => Math.max(0, count + (liked ? -1 : 1)));
  };

  const handleRepost = () => {
    setReposted((previous) => !previous);
    setRepostCount((count) => Math.max(0, count + (reposted ? -1 : 1)));
  };

  const handleCommentSubmit = async (text: string) => {
    await onCommentSubmit?.(text);
    const newComment: PostComment = {
      id: `local-comment-${Date.now()}`,
      author: {
        id: 'current-user',
        username: currentUser.username,
        displayName: currentUser.username,
        avatarUrl: currentUser.avatarUrl,
      },
      text,
      createdAt: 'Just now',
      likeCount: 0,
      likedByCurrentUser: false,
    };
    setLatestComment(newComment);
    setCommentLiked(false);
    setCommentCount((count) => count + 1);
  };

  const sharePost = async () => {
    try {
      await Share.share({ message: [post.caption?.trim(), post.video.uri].filter(Boolean).join('\n\n') });
    } catch {
      Alert.alert('Unable to share', 'Please try sharing this post again.');
    }
  };

  return (
    <PostCard>
      <PostHeader
        author={post.author}
        createdAt={post.createdAt}
        onMenuPress={() => Alert.alert('Post options', 'More post options will be available in a later release.')}
      />
      {post.caption?.trim() ? <TextPostBody text={post.caption.trim()} /> : null}
      <View className="px-0 pb-2">
        <VideoPlayer postId={post.id} uri={post.video.uri} accessibilityLabel={post.video.accessibilityLabel} />
      </View>
      <PostActions
        likeCount={likeCount}
        repostCount={repostCount}
        commentCount={commentCount}
        liked={liked}
        reposted={reposted}
        bookmarked={bookmarked}
        onLike={handleLike}
        onRepost={handleRepost}
        onComment={() => composerRef.current?.focus()}
        onBookmark={() => setBookmarked((value) => !value)}
        onShare={sharePost}
      />
      <View className="mx-4" style={{ height: 1, backgroundColor: theme.colors.divider }} />
      <LikesSummary likes={post.likes} totalLikes={likeCount} />
      <View className="mx-4" style={{ height: 1, backgroundColor: theme.colors.divider }} />
      <CommentPreview
        comment={latestComment ? { ...latestComment, likedByCurrentUser: commentLiked } : null}
        totalComments={commentCount}
        onViewAll={() => composerRef.current?.focus()}
        onLike={() => setCommentLiked((value) => !value)}
      />
      <CommentComposer
        currentUserAvatar={currentUser.avatarUrl}
        currentUsername={currentUser.username}
        inputRef={composerRef}
        onSubmit={handleCommentSubmit}
      />
    </PostCard>
  );
}
