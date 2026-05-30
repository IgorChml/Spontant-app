import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';

const STORAGE_KEY = 'spontan_streak';

function todayStr() { return new Date().toISOString().split('T')[0]; }
function yesterdayStr() {
  const d = new Date();
  d.setDate(d.getDate() - 1);
  return d.toISOString().split('T')[0];
}

interface StreakState {
  currentStreak: number;
  longestStreak: number;
  lastCompletedDate: string | null;
}

interface StreakStore extends StreakState {
  recordCompletion: () => void;
  checkStreak: () => void;
}

export const useStreakStore = create<StreakStore>((set, get) => ({
  currentStreak: 0,
  longestStreak: 0,
  lastCompletedDate: null,

  recordCompletion: () => {
    const { currentStreak, longestStreak, lastCompletedDate } = get();
    const today = todayStr();
    if (lastCompletedDate === today) return;

    const isConsecutive = lastCompletedDate === yesterdayStr();
    const newStreak = isConsecutive ? currentStreak + 1 : 1;
    const newLongest = Math.max(newStreak, longestStreak);

    const updated: StreakState = { currentStreak: newStreak, longestStreak: newLongest, lastCompletedDate: today };
    set(updated);
    void AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
  },

  checkStreak: () => {
    const { lastCompletedDate, currentStreak } = get();
    if (!lastCompletedDate || currentStreak === 0) return;
    const today = todayStr();
    const yesterday = yesterdayStr();
    if (lastCompletedDate !== today && lastCompletedDate !== yesterday) {
      const updated = { ...get(), currentStreak: 0 };
      set({ currentStreak: 0 });
      void AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
    }
  },
}));

AsyncStorage.getItem(STORAGE_KEY).then((raw) => {
  if (!raw) return;
  try { useStreakStore.setState(JSON.parse(raw) as StreakState); } catch { /* ignore */ }
});
