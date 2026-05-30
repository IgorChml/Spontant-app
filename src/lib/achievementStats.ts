import { ACTIVITIES } from '@/src/data/activities';
import type { AchievementStats } from '@/src/store/achievements-store';
import type { HistoryEntry } from '@/src/store/history-store';

export function computeAchievementStats(
  entries: HistoryEntry[],
  currentStreak: number,
  totalBingoLines: number,
  totalFullCards: number
): AchievementStats {
  const completed = entries.filter((e) => e.completed);
  return {
    currentStreak,
    totalCompleted: completed.length,
    totalBingoLines,
    totalFullCards,
    outdoorCount: completed.filter((e) => {
      const a = ACTIVITIES.find((a) => a.name === e.activity);
      return a?.category === 'outdoor_active' || a?.category === 'outdoor_passive';
    }).length,
    creativeCount: completed.filter((e) =>
      ACTIVITIES.find((a) => a.name === e.activity)?.category === 'indoor_creative'
    ).length,
    quickCount: completed.filter((e) =>
      ACTIVITIES.find((a) => a.name === e.activity)?.category === 'quick_escape'
    ).length,
    ruchCount: completed.filter((e) =>
      ACTIVITIES.find((a) => a.name === e.activity)?.category === 'outdoor_active'
    ).length,
  };
}
