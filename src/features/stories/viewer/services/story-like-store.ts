import type { StoryLiker } from '../types';
import type { User } from '@/types/models';

// In-memory development adapter. Replace with an authenticated, server-authorised repository.
const likesByItem = new Map<string, Map<string, StoryLiker>>();

export function toggleLocalStoryLike(itemId: string, user: StoryLiker): boolean {
  const likes = likesByItem.get(itemId) ?? new Map<string, StoryLiker>();
  if (likes.has(user.id)) {
    likes.delete(user.id);
    if (!likes.size) likesByItem.delete(itemId);
    else likesByItem.set(itemId, likes);
    return false;
  }
  likes.set(user.id, user);
  likesByItem.set(itemId, likes);
  return true;
}

export function isLocallyLiked(itemId: string, userId: string): boolean {
  return likesByItem.get(itemId)?.has(userId) ?? false;
}

export function getLocalStoryLikers(itemId: string): StoryLiker[] {
  return [...(likesByItem.get(itemId)?.values() ?? [])];
}

export function toStoryLiker(user: User): StoryLiker {
  return { id: user.id, username: user.username, displayName: user.displayName, avatarUrl: user.avatarUrl };
}
