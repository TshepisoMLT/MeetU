import { useCallback, useEffect, useRef, useState } from 'react';

import { demoFeedDataSource } from './demo-feed-data-source';
import type { FeedDataSource, FeedPost } from './types';

const PAGE_SIZE = 12;
type FeedErrorKind = 'initial' | 'refresh' | 'more';

export function useHomeFeed(source: FeedDataSource = demoFeedDataSource) {
  const [posts, setPosts] = useState<FeedPost[]>([]);
  const [cursor, setCursor] = useState<string | null>(null);
  const [hasMore, setHasMore] = useState(true);
  const [isInitialLoading, setIsInitialLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [isLoadingMore, setIsLoadingMore] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [errorKind, setErrorKind] = useState<FeedErrorKind | null>(null);
  const loadingMoreRef = useRef(false);
  const refreshingRef = useRef(false);
  const requestVersionRef = useRef(0);

  const loadInitial = useCallback(async () => {
    setIsInitialLoading(true);
    setError(null);
    setErrorKind(null);
    try {
      const page = await source.getPage({ cursor: null, pageSize: PAGE_SIZE });
      setPosts(page.items);
      setCursor(page.nextCursor);
      setHasMore(page.hasMore);
    } catch {
      setError('Your feed could not be loaded. Please try again.');
      setErrorKind('initial');
    } finally {
      setIsInitialLoading(false);
    }
  }, [source]);

  useEffect(() => {
    let isActive = true;

    source.getPage({ cursor: null, pageSize: PAGE_SIZE })
      .then((page) => {
        if (!isActive) return;
        setPosts(page.items);
        setCursor(page.nextCursor);
        setHasMore(page.hasMore);
      })
      .catch(() => {
        if (!isActive) return;
        setError('Your feed could not be loaded. Please try again.');
        setErrorKind('initial');
      })
      .finally(() => {
        if (isActive) setIsInitialLoading(false);
      });

    return () => {
      isActive = false;
    };
  }, [source]);

  const refresh = useCallback(async () => {
    if (refreshingRef.current) return;
    refreshingRef.current = true;
    requestVersionRef.current += 1;
    loadingMoreRef.current = false;
    setIsRefreshing(true);
    setError(null);
    setErrorKind(null);
    try {
      const page = await source.getPage({ cursor: null, pageSize: PAGE_SIZE });
      setPosts(page.items);
      setCursor(page.nextCursor);
      setHasMore(page.hasMore);
    } catch {
      setError('Your feed could not be refreshed. Pull down to try again.');
      setErrorKind('refresh');
    } finally {
      refreshingRef.current = false;
      setIsRefreshing(false);
    }
  }, [source]);

  const loadMore = useCallback(async () => {
    if (!hasMore || !cursor || loadingMoreRef.current || refreshingRef.current) return;
    loadingMoreRef.current = true;
    setIsLoadingMore(true);
    setError(null);
    setErrorKind(null);
    const requestVersion = requestVersionRef.current;
    try {
      const page = await source.getPage({ cursor, pageSize: PAGE_SIZE });
      if (requestVersion !== requestVersionRef.current) return;
      setPosts((current) => {
        const seenIds = new Set(current.map((item) => item.post.id));
        const uniqueItems = page.items.filter((item) => {
          if (seenIds.has(item.post.id)) return false;
          seenIds.add(item.post.id);
          return true;
        });
        return uniqueItems.length ? [...current, ...uniqueItems] : current;
      });
      setCursor(page.nextCursor);
      setHasMore(page.hasMore);
    } catch {
      if (requestVersion === requestVersionRef.current) {
        setError('More posts could not be loaded. Try again.');
        setErrorKind('more');
      }
    } finally {
      loadingMoreRef.current = false;
      setIsLoadingMore(false);
    }
  }, [cursor, hasMore, source]);

  const retry = useCallback(() => {
    if (errorKind === 'initial' || posts.length === 0) return loadInitial();
    if (errorKind === 'more') return loadMore();
    return refresh();
  }, [errorKind, loadInitial, loadMore, posts.length, refresh]);

  return {
    posts,
    hasMore,
    isInitialLoading,
    isRefreshing,
    isLoadingMore,
    error,
    refresh,
    loadMore,
    retry,
  };
}
