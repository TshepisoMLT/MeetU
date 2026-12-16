import { useCallback, useEffect, useState } from 'react';

import { getConversations } from '../services/conversation-storage';
import type { Conversation } from '../types';

export function useConversations() {
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async (showLoading = false) => {
    if (showLoading) setIsLoading(true);
    setError(null);
    try {
      const next = await getConversations();
      setConversations(next);
    } catch {
      setError('Your conversations could not be loaded. Please try again.');
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    void load(true);
  }, [load]);

  const replaceConversations = useCallback((next: Conversation[]) => {
    setConversations(next);
    setError(null);
  }, []);

  const retry = useCallback(() => load(true), [load]);

  return { conversations, isLoading, error, retry, replaceConversations };
}
