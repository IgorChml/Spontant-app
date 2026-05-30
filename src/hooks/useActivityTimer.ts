import AsyncStorage from '@react-native-async-storage/async-storage';
import { useCallback, useEffect, useRef, useState } from 'react';

export interface UseActivityTimerResult {
  startedAt: number | null;
  elapsed: number;
  timerReady: boolean;
  progressRatio: number;
  remainingMin: number;
  clear: () => Promise<void>;
}

export function useActivityTimer(
  activityId: string,
  durationMin: number
): UseActivityTimerResult {
  const [startedAt, setStartedAt] = useState<number | null>(null);
  const [elapsed, setElapsed] = useState(0);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const minDurationMs = durationMin * 60_000 * 0.8;

  useEffect(() => {
    const key = `timer_start_${activityId}`;
    AsyncStorage.getItem(key).then((val) => {
      const ts = val ? parseInt(val, 10) : Date.now();
      if (!val) AsyncStorage.setItem(key, String(ts));
      setStartedAt(ts);
      setElapsed(Date.now() - ts);
    });
  }, [activityId]);

  useEffect(() => {
    if (!startedAt) return;
    intervalRef.current = setInterval(() => {
      setElapsed(Date.now() - startedAt);
    }, 10_000);
    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, [startedAt]);

  const clear = useCallback(async () => {
    await AsyncStorage.removeItem(`timer_start_${activityId}`);
    if (intervalRef.current) clearInterval(intervalRef.current);
  }, [activityId]);

  const timerReady = elapsed >= minDurationMs;
  const progressRatio = minDurationMs > 0 ? Math.min(elapsed / minDurationMs, 1) : 0;
  const remainingMs = Math.max(minDurationMs - elapsed, 0);
  const remainingMin = Math.ceil(remainingMs / 60_000);

  return { startedAt, elapsed, timerReady, progressRatio, remainingMin, clear };
}
