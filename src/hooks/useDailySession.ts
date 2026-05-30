import { useCallback, useEffect, useMemo, useRef } from 'react';
import { Animated, Easing } from 'react-native';
import { ACTIVITIES } from '@/src/data/activities';
import { useDailySessionStore } from '@/src/store/daily-session-store';
import type { ActivityWithPlace } from '@/src/types';

export type RollFn = (maxMinutes?: number, excludeIds?: string[]) => ActivityWithPlace;

export function useDailySession(rollActivity: RollFn, selectedTime: number) {
  const store = useDailySessionStore();
  const slideX = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    void store.ensureToday();
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const currentActivity = useMemo((): ActivityWithPlace | null => {
    const id = store.getCurrentActivityId();
    if (!id) return null;
    const found = ACTIVITIES.find((a) => a.id === id);
    return found ? { ...found } : null;
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [store.session]);

  const slideIn = useCallback((fromRight: boolean) => {
    slideX.setValue(fromRight ? 400 : -400);
    Animated.timing(slideX, {
      toValue: 0,
      duration: 280,
      easing: Easing.out(Easing.exp),
      useNativeDriver: true,
    }).start();
  }, [slideX]);

  const rollFirst = useCallback(async () => {
    const activity = rollActivity(selectedTime, []);
    await store.startSession(activity.id);
    slideIn(true);
  }, [rollActivity, selectedTime, store, slideIn]);

  const handleReroll = useCallback(async () => {
    if (!store.canReroll()) return;
    const excludeIds = store.session?.seenActivityIds ?? [];
    const newActivity = rollActivity(selectedTime, excludeIds);

    Animated.timing(slideX, {
      toValue: -400,
      duration: 200,
      easing: Easing.in(Easing.ease),
      useNativeDriver: true,
    }).start(async () => {
      slideX.setValue(400);
      await store.reroll(newActivity.id);
      Animated.timing(slideX, {
        toValue: 0,
        duration: 280,
        easing: Easing.out(Easing.exp),
        useNativeDriver: true,
      }).start();
    });
  }, [rollActivity, selectedTime, store, slideX]);

  const handleGoBack = useCallback(async () => {
    if (!store.canGoBack()) return;
    Animated.timing(slideX, {
      toValue: 400,
      duration: 200,
      easing: Easing.in(Easing.ease),
      useNativeDriver: true,
    }).start(async () => {
      slideX.setValue(-400);
      await store.goBack();
      Animated.timing(slideX, {
        toValue: 0,
        duration: 280,
        easing: Easing.out(Easing.exp),
        useNativeDriver: true,
      }).start();
    });
  }, [store, slideX]);

  return {
    session: store.session,
    currentActivity,
    slideX,
    rollFirst,
    handleReroll,
    handleGoBack,
    canReroll: store.canReroll(),
    canGoBack: store.canGoBack(),
    rerollsLeft: store.session?.rerollsLeft ?? 3,
  };
}
