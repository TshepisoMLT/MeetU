import { useCallback, useReducer } from 'react';

import type { User } from '@/types/models';
import { getLocalStoryLikers, isLocallyLiked, toStoryLiker, toggleLocalStoryLike } from '../services/story-like-store';

export function useStoryInteractions(currentUser: User, itemId: string) {
  const [, refresh] = useReducer((value: number) => value + 1, 0);
  const liked = isLocallyLiked(itemId, currentUser.id);
  const likers = getLocalStoryLikers(itemId);

  const toggleLike = useCallback(() => {
    toggleLocalStoryLike(itemId, toStoryLiker(currentUser));
    refresh();
  }, [currentUser, itemId]);

  return { liked, likers, likeCount: likers.length, toggleLike };
}
