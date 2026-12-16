import { useCallback, useEffect, useState } from 'react';

import { getConversations } from '../services/conversation-storage';
import type { Conversation } from '../types';

const LOAD_ERROR = 'Your conversations could not be loaded. Please try again.';

export function useConversations() {
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;

    getConversations()
      .then((next) => {
        if (active) setConversations(next);
      })
      .catch(() => {
        if (active) setError(LOAD_ERROR);
      })
      .finally(() => {
        if (active) setIsLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  const replaceConversations = useCallback((next: Conversation[]) => {
    setConversations(next);
    setError(null);
  }, []);

  const retry = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const next = await getConversations();
      setConversations(next);
    } catch {
      setError(LOAD_ERROR);
    } finally {
      setIsLoading(false);
    }
  }, []);

  return { conversations, isLoading, error, retry, replaceConversations };
}
