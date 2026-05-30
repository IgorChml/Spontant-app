import { useBingoStore } from '@/src/store/bingo-store';
import { useAchievementsStore } from '@/src/store/achievements-store';
import { ALL_ACHIEVEMENTS } from '@/src/data/achievements';
import type { Trophy } from '@/src/types';

export function getAllTrophies(): Trophy[] {
  const bingoStore = useBingoStore.getState();
  const achievementsStore = useAchievementsStore.getState();

  const allCards = [
    ...bingoStore.archivedCards,
    ...(bingoStore.card ? [bingoStore.card] : []),
  ];

  const bingoTrophies: Trophy[] = [];

  allCards.forEach((card) => {
    (card.badges ?? [])
      .filter((b) => b.type === 'line')
      .forEach((badge) => {
        bingoTrophies.push({
          id: badge.id,
          source: 'bingo',
          title: 'Linia Bingo',
          description: card.monthLabel ?? card.id,
          emoji: '🎯',
          earned: true,
          earnedAt: badge.earnedAt,
          pointsAwarded: badge.pointsAwarded,
          monthLabel: card.monthLabel,
          bingoType: 'line',
        });
      });

    if (card.badgeEarned) {
      const fullBadge = (card.badges ?? []).find((b) => b.type === 'full_card');
      bingoTrophies.push({
        id: `bingo_full_${card.id}`,
        source: 'bingo',
        title: 'Pełna karta Bingo',
        description: card.monthLabel ?? card.id,
        emoji: '🏆',
        earned: true,
        earnedAt: fullBadge?.earnedAt,
        pointsAwarded: fullBadge?.pointsAwarded ?? 50,
        monthLabel: card.monthLabel,
        bingoType: 'full_card',
      });
    }
  });

  const achievementTrophies: Trophy[] = ALL_ACHIEVEMENTS.map((def) => ({
    id: def.id,
    source: 'achievement' as const,
    title: def.title,
    description: def.description,
    emoji: def.emoji,
    earned: achievementsStore.isEarned(def.id),
    earnedAt: achievementsStore.earned[def.id]?.earnedAt,
    pointsAwarded: def.pointsAwarded,
  }));

  return [...bingoTrophies, ...achievementTrophies];
}
