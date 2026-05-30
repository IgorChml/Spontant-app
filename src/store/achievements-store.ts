import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { ALL_ACHIEVEMENTS } from '@/src/data/achievements';
import { useWalletStore } from '@/src/store/wallet-store';
import type { Achievement } from '@/src/types';

export interface AchievementStats {
  currentStreak: number;
  totalCompleted: number;
  totalBingoLines: number;
  totalFullCards: number;
  outdoorCount: number;
  creativeCount: number;
  quickCount: number;
  ruchCount: number;
}

type EarnedRecord = Record<string, { earnedAt: number; pointsAwarded: number }>;

interface AchievementsStore {
  earned: EarnedRecord;
  pendingCelebration: Achievement[];
  checkAndAward: (stats: AchievementStats) => Achievement[];
  isEarned: (id: string) => boolean;
  getAll: () => Achievement[];
  dismissCelebration: () => void;
}

export const useAchievementsStore = create<AchievementsStore>((set, get) => ({
  earned: {},
  pendingCelebration: [],

  checkAndAward: (stats) => {
    const { earned } = get();
    const newlyEarned: Achievement[] = [];

    for (const def of ALL_ACHIEVEMENTS) {
      if (earned[def.id]) continue;

      let currentValue = 0;
      switch (def.category) {
        case 'streak':   currentValue = stats.currentStreak; break;
        case 'total':    currentValue = stats.totalCompleted; break;
        case 'bingo':
          currentValue = def.id.includes('line') ? stats.totalBingoLines : stats.totalFullCards;
          break;
        case 'outdoor':  currentValue = stats.outdoorCount; break;
        case 'creative': currentValue = stats.creativeCount; break;
        case 'quick':    currentValue = stats.quickCount; break;
        case 'ruch':     currentValue = stats.ruchCount; break;
      }

      if (currentValue >= def.threshold) {
        newlyEarned.push({ ...def, earned: true, earnedAt: Date.now() });
        useWalletStore.getState().addPoints(def.pointsAwarded, 'activity_complete', `Odznaka: ${def.title}`);
      }
    }

    if (newlyEarned.length > 0) {
      const newEarned = { ...earned };
      newlyEarned.forEach((a) => {
        newEarned[a.id] = { earnedAt: a.earnedAt!, pointsAwarded: a.pointsAwarded };
      });
      set({ earned: newEarned, pendingCelebration: [...get().pendingCelebration, ...newlyEarned] });
      void AsyncStorage.setItem('spontan_achievements', JSON.stringify(newEarned));
    }

    return newlyEarned;
  },

  isEarned: (id) => !!get().earned[id],

  getAll: () => {
    const { earned } = get();
    return ALL_ACHIEVEMENTS.map((def) => ({
      ...def,
      earned: !!earned[def.id],
      earnedAt: earned[def.id]?.earnedAt,
    }));
  },

  dismissCelebration: () => set({ pendingCelebration: [] }),
}));

AsyncStorage.getItem('spontan_achievements').then((raw) => {
  if (!raw) return;
  try {
    useAchievementsStore.setState({ earned: JSON.parse(raw) as EarnedRecord });
  } catch { /* ignore */ }
});
