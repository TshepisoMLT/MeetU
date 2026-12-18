import { hydrateFeedPost, mockFeedPosts } from '@/features/feed/data/demo-feed-data';
import type { FeedDataSource, FeedPageRequest } from './types';

/**
 * Local demo adapter. It paginates synchronously over fixtures and deliberately
 * does not simulate a backend request or add artificial latency.
 */
export const demoFeedDataSource: FeedDataSource = {
  async getPage({ cursor, pageSize }: FeedPageRequest) {
    const start = Math.max(0, Number.parseInt(cursor ?? '0', 10) || 0);
    const items = mockFeedPosts.slice(start, start + pageSize).map(hydrateFeedPost);
    const nextIndex = start + items.length;
    return {
      items,
      nextCursor: nextIndex < mockFeedPosts.length ? String(nextIndex) : null,
      hasMore: nextIndex < mockFeedPosts.length,
    };
  },
};
