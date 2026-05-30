import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import type { DailySession } from '@/src/types';
import { ACTIVITIES } from '@/src/data/activities';
import { useHistoryStore } from './history-store';

const REROLLS_PER_DAY = 3;

function todayStr(): string {
  return new Date().toISOString().slice(0, 10);
}

function sessionKey(date: string): string {
  return `spontan_daily_${date}`;
}

async function persistSession(session: DailySession): Promise<void> {
  await AsyncStorage.setItem(sessionKey(session.date), JSON.stringify(session));
}

type DailySessionStore = {
  session: DailySession | null;
  ensureToday: () => Promise<void>;
  startSession: (activityId: string) => Promise<void>;
  reroll: (newActivityId: string) => Promise<boolean>;
  goBack: () => Promise<string | null>;
  complete: (activityId: string, level: 1 | 2 | 3) => Promise<void>;
  getCurrentActivityId: () => string | null;
  canReroll: () => boolean;
  canGoBack: () => boolean;
  addBonusReroll: () => void;
};

export const useDailySessionStore = create<DailySessionStore>((set, get) => ({
  session: null,

  ensureToday: async () => {
    const today = todayStr();

    // Close expired in-memory active session from a previous day
    const current = get().session;
    if (current && current.date !== today && current.status === 'active') {
      const skipped: DailySession = { ...current, status: 'skipped' };
      await persistSession(skipped);
      const skippedId = current.seenActivityIds[current.currentIndex];
      if (skippedId) {
        const act = ACTIVITIES.find((a) => a.id === skippedId);
        if (act) {
          useHistoryStore.getState().addEntry(act.name, act.emoji, false);
        }
      }
    }

    // Load or create today's session
    const raw = await AsyncStorage.getItem(sessionKey(today));
    if (raw) {
      set({ session: JSON.parse(raw) as DailySession });
      return;
    }

    const fresh: DailySession = {
      date: today,
      status: 'idle',
      seenActivityIds: [],
      currentIndex: -1,
      rerollsLeft: REROLLS_PER_DAY,
      completedActivityId: null,
      completedAt: null,
      verificationLevel: null,
    };
    await persistSession(fresh);
    set({ session: fresh });
  },

  startSession: async (activityId: string) => {
    const s = get().session;
    if (!s) return;
    const updated: DailySession = {
      ...s,
      status: 'active',
      seenActivityIds: [activityId],
      currentIndex: 0,
    };
    await persistSession(updated);
    set({ session: updated });
  },

  reroll: async (newActivityId: string): Promise<boolean> => {
    const s = get().session;
    if (!s || s.rerollsLeft <= 0) return false;

    const trimmed = s.seenActivityIds.slice(0, s.currentIndex + 1);
    const updated: DailySession = {
      ...s,
      seenActivityIds: [...trimmed, newActivityId],
      currentIndex: trimmed.length,
      rerollsLeft: s.rerollsLeft - 1,
    };
    await persistSession(updated);
    set({ session: updated });
    return true;
  },

  goBack: async (): Promise<string | null> => {
    const s = get().session;
    if (!s || s.currentIndex <= 0) return null;

    const newIndex = s.currentIndex - 1;
    const updated: DailySession = { ...s, currentIndex: newIndex };
    await persistSession(updated);
    set({ session: updated });
    return s.seenActivityIds[newIndex];
  },

  complete: async (activityId: string, level: 1 | 2 | 3) => {
    const s = get().session;
    if (!s) return;
    const updated: DailySession = {
      ...s,
      status: 'completed',
      completedActivityId: activityId,
      completedAt: Date.now(),
      verificationLevel: level,
    };
    await persistSession(updated);
    set({ session: updated });
  },

  getCurrentActivityId: (): string | null => {
    const s = get().session;
    if (!s || s.currentIndex < 0) return null;
    return s.seenActivityIds[s.currentIndex] ?? null;
  },

  canReroll: (): boolean => {
    const s = get().session;
    return !!s && s.status === 'active' && s.rerollsLeft > 0;
  },

  canGoBack: (): boolean => {
    const s = get().session;
    return !!s && s.status === 'active' && s.currentIndex > 0;
  },

  addBonusReroll: () => {
    const s = get().session;
    if (!s) return;
    const updated: DailySession = { ...s, rerollsLeft: s.rerollsLeft + 1 };
    set({ session: updated });
    void AsyncStorage.setItem(sessionKey(updated.date), JSON.stringify(updated));
  },
}));
