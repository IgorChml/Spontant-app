import AsyncStorage from '@react-native-async-storage/async-storage';
import { format } from 'date-fns';
import { pl } from 'date-fns/locale';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import type { ActivityCategory, BingoBadge } from '@/src/types';

export interface BingoCell {
  id: string;
  category: ActivityCategory;
  emoji: string;
  label: string;
  completed: boolean;
  completedAt?: number;
  activityName?: string;
}

export interface BingoCard {
  id: string;
  cells: BingoCell[];
  createdAt: number;
  completedLines: string[];
  badgeEarned: boolean;
  // New fields (backward-compat: may be missing in stored data)
  badges: BingoBadge[];
  earnedPoints: number;
  monthLabel: string;
}

export const BINGO_CATEGORIES: Omit<BingoCell, 'id' | 'completed'>[] = [
  { category: 'outdoor_active', emoji: '🏃', label: 'Ruch' },
  { category: 'indoor_food', emoji: '☕', label: 'Jedzenie' },
  { category: 'indoor_creative', emoji: '🎨', label: 'Kreatywne' },
  { category: 'outdoor_passive', emoji: '🌿', label: 'Natura' },
  { category: 'office_break', emoji: '💼', label: 'Biurowe' },
  { category: 'social', emoji: '👥', label: 'Social' },
  { category: 'solo_discovery', emoji: '🔍', label: 'Odkrycie' },
  { category: 'hidden_gem', emoji: '💎', label: 'Perełka' },
  { category: 'quick_escape', emoji: '⚡', label: 'Szybkie' },
];

export const LINE_INDICES: Record<string, number[]> = {
  row0: [0, 1, 2],
  row1: [3, 4, 5],
  row2: [6, 7, 8],
  col0: [0, 3, 6],
  col1: [1, 4, 7],
  col2: [2, 5, 8],
  diag0: [0, 4, 8],
  diag1: [2, 4, 6],
};

export const LINE_LABELS: Record<string, string> = {
  row0: 'Rząd 1', row1: 'Rząd 2', row2: 'Rząd 3',
  col0: 'Kolumna 1', col1: 'Kolumna 2', col2: 'Kolumna 3',
  diag0: 'Przekątna (↘)', diag1: 'Przekątna (↗)',
};

function createFreshCard(cardId: string): BingoCard {
  return {
    id: cardId,
    cells: BINGO_CATEGORIES.map((cat, i) => ({
      id: `${cardId}-${i}`,
      ...cat,
      completed: false,
    })),
    createdAt: Date.now(),
    completedLines: [],
    badgeEarned: false,
    badges: [],
    earnedPoints: 0,
    monthLabel: format(new Date(), 'LLLL yyyy', { locale: pl }),
  };
}

function patchCard(raw: Partial<BingoCard>): BingoCard {
  return {
    id: raw.id ?? '',
    cells: raw.cells ?? [],
    createdAt: raw.createdAt ?? 0,
    completedLines: raw.completedLines ?? [],
    badgeEarned: raw.badgeEarned ?? false,
    badges: raw.badges ?? [],
    earnedPoints: raw.earnedPoints ?? 0,
    monthLabel: raw.monthLabel ?? (raw.id ?? ''),
  };
}

function findNewLines(cells: BingoCell[], existingLines: string[]): string[] {
  return Object.entries(LINE_INDICES)
    .filter(([id, indices]) => !existingLines.includes(id) && indices.every((i) => cells[i].completed))
    .map(([id]) => id);
}

interface BingoStore {
  card: BingoCard | null;
  newLines: string[];
  archivedCards: BingoCard[];

  ensureCard: () => void;
  markCell: (category: ActivityCategory, activityName: string) => void;
  checkLines: () => string[];
  dismissNewLines: () => void;

  awardLineRewards: (newLines: string[]) => number;
  awardFullCardReward: () => number;
  isFullCardCompleted: () => boolean;
  archiveCurrentCard: () => void;
}

export const useBingoStore = create<BingoStore>()(
  persist(
    (set, get) => ({
      card: null,
      newLines: [],
      archivedCards: [],

      ensureCard: () => {
        const cardId = format(new Date(), 'yyyy-MM');
        const { card } = get();

        if (!card || card.id !== cardId) {
          // Archive if previous card had any activity
          if (card && card.cells.some((c) => c.completed)) {
            get().archiveCurrentCard();
          }
          set({ card: createFreshCard(cardId) });
        }
      },

      markCell: (category, activityName) => {
        const { card } = get();
        if (!card) return;
        const idx = card.cells.findIndex((c) => c.category === category && !c.completed);
        if (idx === -1) return;
        const updated = card.cells.map((c, i) =>
          i === idx ? { ...c, completed: true, completedAt: Date.now(), activityName } : c
        );
        set({ card: { ...card, cells: updated } });
      },

      checkLines: () => {
        const { card } = get();
        if (!card) return [];
        const newLines = findNewLines(card.cells, card.completedLines);
        if (newLines.length > 0) {
          const allLines = [...card.completedLines, ...newLines];
          set({
            card: { ...card, completedLines: allLines, badgeEarned: true },
            newLines,
          });
        }
        return newLines;
      },

      dismissNewLines: () => set({ newLines: [] }),

      awardLineRewards: (newLines: string[]) => {
        const { card } = get();
        if (!card || newLines.length === 0) return 0;

        const unawardedLines = newLines.filter((lineId) => {
          const badgeId = `bingo_line_${card.id}_${lineId}`;
          return !card.badges.some((b) => b.id === badgeId);
        });

        if (unawardedLines.length === 0) return 0;

        const newBadges: BingoBadge[] = unawardedLines.map((lineId) => ({
          id: `bingo_line_${card.id}_${lineId}`,
          type: 'line' as const,
          cardId: card.id,
          lineId,
          earnedAt: Date.now(),
          pointsAwarded: 10,
        }));

        const pointsAwarded = unawardedLines.length * 10;

        set({
          card: {
            ...card,
            badges: [...card.badges, ...newBadges],
            earnedPoints: card.earnedPoints + pointsAwarded,
          },
        });

        return pointsAwarded;
      },

      awardFullCardReward: () => {
        const { card } = get();
        if (!card) return 0;
        if (!card.cells.every((c) => c.completed)) return 0;

        const fullCardBadgeId = `bingo_full_${card.id}`;
        if (card.badges.some((b) => b.id === fullCardBadgeId)) return 0;

        const badge: BingoBadge = {
          id: fullCardBadgeId,
          type: 'full_card',
          cardId: card.id,
          earnedAt: Date.now(),
          pointsAwarded: 50,
        };

        set({
          card: {
            ...card,
            badges: [...card.badges, badge],
            earnedPoints: card.earnedPoints + 50,
          },
        });

        return 50;
      },

      isFullCardCompleted: () => {
        const { card } = get();
        return !!card && card.cells.every((c) => c.completed);
      },

      archiveCurrentCard: () => {
        const { card, archivedCards } = get();
        if (!card) return;
        const newArchive = [card, ...archivedCards].slice(0, 24);
        set({ archivedCards: newArchive });
        void AsyncStorage.setItem('spontan_bingo_archive', JSON.stringify(newArchive));
      },
    }),
    {
      name: 'spontan_bingo',
      storage: createJSONStorage(() => AsyncStorage),
      partialize: (state) => ({ card: state.card, newLines: state.newLines }),
      merge: (persisted, current) => {
        const p = persisted as { card?: Partial<BingoCard> | null; newLines?: string[] };
        return {
          ...(current as BingoStore),
          newLines: p.newLines ?? [],
          card: p.card ? patchCard(p.card) : null,
        };
      },
    }
  )
);

// Load archive from separate storage key after store is created
AsyncStorage.getItem('spontan_bingo_archive').then((raw) => {
  if (!raw) return;
  try {
    const cards = (JSON.parse(raw) as Array<Partial<BingoCard>>).map(patchCard);
    useBingoStore.setState({ archivedCards: cards });
  } catch {
    // ignore corrupted data
  }
});
