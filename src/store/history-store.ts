import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import type { VerificationLevel } from '@/src/types';

export type HistoryEntry = {
  id: string;
  activity: string;
  emoji: string;
  timestamp: number;
  completed: boolean;
  activityId?: string;
  pointsEarned?: number;
  verificationLevel?: VerificationLevel;
  streakBonus?: number;
  proofImageUri?: string;
  verifiedGps?: boolean;
  timerElapsed?: boolean;
};

type EntryExtra = Pick<
  HistoryEntry,
  'verificationLevel' | 'streakBonus' | 'proofImageUri' | 'verifiedGps' | 'timerElapsed' | 'activityId' | 'pointsEarned'
>;

type HistoryStore = {
  entries: HistoryEntry[];
  addEntry: (activity: string, emoji: string, completed?: boolean, extra?: Partial<EntryExtra>) => void;
  updateEntry: (id: string, patch: Partial<HistoryEntry>) => void;
  markCompleted: (id: string) => void;
  removeEntry: (id: string) => void;
  clearAll: () => void;
};

export const useHistoryStore = create<HistoryStore>()(
  persist(
    (set) => ({
      entries: [],
      addEntry: (activity, emoji, completed = false, extra) => {
        const entry: HistoryEntry = {
          id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
          activity,
          emoji,
          timestamp: Date.now(),
          completed,
          verificationLevel: extra?.verificationLevel ?? 1,
          streakBonus: extra?.streakBonus ?? 1,
          proofImageUri: extra?.proofImageUri,
          verifiedGps: extra?.verifiedGps,
          timerElapsed: extra?.timerElapsed,
          activityId: extra?.activityId,
          pointsEarned: extra?.pointsEarned,
        };
        set((s) => ({ entries: [entry, ...s.entries] }));
      },
      updateEntry: (id, patch) => {
        set((s) => ({
          entries: s.entries.map((e) => (e.id === id ? { ...e, ...patch } : e)),
        }));
      },
      markCompleted: (id) =>
        set((s) => ({
          entries: s.entries.map((e) => (e.id === id ? { ...e, completed: true } : e)),
        })),
      removeEntry: (id) =>
        set((s) => ({ entries: s.entries.filter((e) => e.id !== id) })),
      clearAll: () => set({ entries: [] }),
    }),
    {
      name: 'antynuda_history',
      storage: createJSONStorage(() => AsyncStorage),
    }
  )
);
