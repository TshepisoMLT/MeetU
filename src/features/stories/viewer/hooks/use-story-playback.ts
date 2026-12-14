import { useEffect, useRef, useState } from 'react';

const IMAGE_AND_TEXT_DURATION_MS = 5000;

type UseStoryPlaybackOptions = {
  itemId: string;
  isActive: boolean;
  isPaused: boolean;
  onComplete: () => void;
};

export function useStoryPlayback({
  itemId,
  isActive,
  isPaused,
  onComplete,
}: UseStoryPlaybackOptions) {
  const [elapsedMs, setElapsedMs] = useState(0);
  const elapsedRef = useRef(0);
  const startedAtRef = useRef<number | null>(null);
  const completedRef = useRef(false);

  useEffect(() => {
    elapsedRef.current = 0;
    startedAtRef.current = null;
    completedRef.current = false;
    setElapsedMs(0);
  }, [itemId]);

  useEffect(() => {
    if (!isActive || isPaused || completedRef.current) return;

    startedAtRef.current = Date.now();
    const interval = setInterval(() => {
      const startedAt = startedAtRef.current;
      if (startedAt === null) return;
      const nextElapsed = Math.min(
        IMAGE_AND_TEXT_DURATION_MS,
        elapsedRef.current + Date.now() - startedAt,
      );
      elapsedRef.current = nextElapsed;
      startedAtRef.current = Date.now();
      setElapsedMs(nextElapsed);
      if (nextElapsed >= IMAGE_AND_TEXT_DURATION_MS && !completedRef.current) {
        completedRef.current = true;
        onComplete();
      }
    }, 50);

    return () => {
      const startedAt = startedAtRef.current;
      if (startedAt !== null) {
        elapsedRef.current = Math.min(
          IMAGE_AND_TEXT_DURATION_MS,
          elapsedRef.current + Date.now() - startedAt,
        );
        startedAtRef.current = null;
      }
      clearInterval(interval);
    };
  }, [isActive, isPaused, itemId, onComplete]);

  return {
    progress: Math.min(1, elapsedMs / IMAGE_AND_TEXT_DURATION_MS),
    durationMs: IMAGE_AND_TEXT_DURATION_MS,
  };
}
