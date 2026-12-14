import { useEffect, useRef, useState } from 'react';

const STORY_DURATION_MS = 5000;

type ElapsedState = { itemId: string; elapsedMs: number };

type UseStoryPlaybackOptions = {
  itemId: string;
  isActive: boolean;
  isPaused: boolean;
  onComplete: () => void;
};

export function useStoryPlayback({ itemId, isActive, isPaused, onComplete }: UseStoryPlaybackOptions) {
  const [elapsedState, setElapsedState] = useState<ElapsedState>({ itemId: '', elapsedMs: 0 });
  const elapsedRef = useRef<ElapsedState>({ itemId: '', elapsedMs: 0 });
  const completedRef = useRef(false);
  const onCompleteRef = useRef(onComplete);

  useEffect(() => {
    onCompleteRef.current = onComplete;
  }, [onComplete]);

  useEffect(() => {
    if (!isActive || isPaused || !itemId || completedRef.current) return;

    if (elapsedRef.current.itemId !== itemId) {
      elapsedRef.current = { itemId, elapsedMs: 0 };
      completedRef.current = false;
    }
    const initialElapsed = elapsedRef.current.elapsedMs;
    const startedAt = Date.now();

    const tick = () => {
      const elapsedMs = Math.min(STORY_DURATION_MS, initialElapsed + Date.now() - startedAt);
      elapsedRef.current = { itemId, elapsedMs };
      setElapsedState({ itemId, elapsedMs });
      if (elapsedMs >= STORY_DURATION_MS && !completedRef.current) {
        completedRef.current = true;
        onCompleteRef.current();
      }
    };

    const interval = setInterval(tick, 50);
    return () => {
      clearInterval(interval);
      const elapsedMs = Math.min(STORY_DURATION_MS, initialElapsed + Date.now() - startedAt);
      elapsedRef.current = { itemId, elapsedMs };
    };
  }, [isActive, isPaused, itemId]);

  const elapsedMs = elapsedState.itemId === itemId ? elapsedState.elapsedMs : 0;
  return { progress: Math.min(1, elapsedMs / STORY_DURATION_MS), durationMs: STORY_DURATION_MS };
}
