import { format } from 'date-fns';
import { pl } from 'date-fns/locale';
import { useEffect, useRef } from 'react';
import { Animated, Text, View } from 'react-native';
import {
  BINGO_CATEGORIES,
  LINE_INDICES,
  type BingoCard as BingoCardType,
  type BingoCell,
} from '@/src/store/bingo-store';
import { theme } from '@/src/theme';

function formatCardMonth(cardId: string): string {
  const [year, month] = cardId.split('-').map(Number);
  const date = new Date(year, month - 1, 1);
  const name = format(date, 'LLLL yyyy', { locale: pl });
  return name.charAt(0).toUpperCase() + name.slice(1);
}

function getCellsInLines(lineIds: string[]): Set<number> {
  const result = new Set<number>();
  for (const id of lineIds) {
    LINE_INDICES[id]?.forEach((i) => result.add(i));
  }
  return result;
}

function BingoCellView({
  cell,
  isInLine,
  index,
}: {
  cell: BingoCell;
  isInLine: boolean;
  index: number;
}) {
  const scale = useRef(new Animated.Value(1)).current;
  const prevCompleted = useRef(cell.completed);

  useEffect(() => {
    if (cell.completed && !prevCompleted.current) {
      Animated.sequence([
        Animated.timing(scale, { toValue: 1.15, duration: 150, useNativeDriver: true }),
        Animated.timing(scale, { toValue: 1, duration: 150, useNativeDriver: true }),
      ]).start();
    }
    prevCompleted.current = cell.completed;
  }, [cell.completed, scale]);

  const bg = isInLine ? '#534AB7' : cell.completed ? '#2D2A4E' : theme.colors.surfaceElevated;
  const borderColor = isInLine
    ? theme.colors.primary
    : cell.completed
    ? theme.colors.primary
    : '#2A2A3E';

  return (
    <Animated.View
      style={[
        cellContainer,
        { backgroundColor: bg, borderColor, transform: [{ scale }] },
      ]}
    >
      {cell.completed && (
        <Text style={checkmark}>✓</Text>
      )}
      <Text style={cellEmoji}>{cell.emoji}</Text>
      <Text style={[cellLabel, cell.completed && { color: '#fff' }]}>{cell.label}</Text>
    </Animated.View>
  );
}

interface BingoCardProps {
  card: BingoCardType;
}

export function BingoCard({ card }: BingoCardProps) {
  const completedCount = card.cells.filter((c) => c.completed).length;
  const inLineIndices = getCellsInLines(card.completedLines);
  const progressPct = completedCount / 9;

  return (
    <View style={wrapper}>
      {/* Header */}
      <View style={headerRow}>
        <Text style={headerTitle}>🎯 Bingo miesiąca</Text>
        <Text style={headerMonth}>{formatCardMonth(card.id)}</Text>
      </View>

      {/* Badge banner */}
      {card.badgeEarned && (
        <View style={badgeBanner}>
          <Text style={badgeBannerText}>🏆 Bingo! Odznaka zdobyta!</Text>
        </View>
      )}

      {/* 3×3 Grid */}
      <View style={grid}>
        {card.cells.map((cell, i) => (
          <BingoCellView
            key={cell.id}
            cell={cell}
            isInLine={inLineIndices.has(i)}
            index={i}
          />
        ))}
      </View>

      {/* Progress bar */}
      <View style={progressSection}>
        <Text style={progressLabel}>{completedCount}/9 kategorii odkrytych</Text>
        <View style={progressTrack}>
          <View style={[progressFill, { width: `${progressPct * 100}%` as unknown as number }]} />
        </View>
      </View>
    </View>
  );
}

export function BingoMiniPreview({ cells }: { cells: BingoCell[] }) {
  return (
    <View style={miniGrid}>
      {cells.map((cell, i) => (
        <View
          key={i}
          style={[
            miniDot,
            cell.completed
              ? { backgroundColor: theme.colors.primary, borderColor: theme.colors.primary }
              : { backgroundColor: 'transparent', borderColor: '#2A2A3E' },
          ]}
        />
      ))}
    </View>
  );
}

// ─── Styles ─────────────────────────────────────────────────────────────────

const wrapper: object = {
  backgroundColor: theme.colors.surfaceElevated,
  borderRadius: 16,
  borderWidth: 0.5,
  borderColor: '#2A2A3E',
  padding: 16,
  gap: 14,
};

const headerRow: object = {
  flexDirection: 'row',
  justifyContent: 'space-between',
  alignItems: 'center',
};

const headerTitle: object = {
  fontSize: 16,
  fontWeight: '700',
  color: theme.colors.textPrimary,
};

const headerMonth: object = {
  fontSize: 13,
  color: theme.colors.textSecondary,
};

const badgeBanner: object = {
  backgroundColor: `${theme.colors.accentAmber}22`,
  borderRadius: 10,
  borderWidth: 0.5,
  borderColor: theme.colors.accentAmber,
  paddingVertical: 8,
  alignItems: 'center',
};

const badgeBannerText: object = {
  fontSize: 14,
  fontWeight: '700',
  color: theme.colors.accentAmber,
};

const grid: object = {
  flexDirection: 'row',
  flexWrap: 'wrap',
  gap: 6,
};

const cellContainer: object = {
  width: '30.5%',
  aspectRatio: 1,
  borderRadius: 10,
  borderWidth: 1,
  alignItems: 'center',
  justifyContent: 'center',
  gap: 3,
  position: 'relative',
};

const checkmark: object = {
  position: 'absolute',
  top: 4,
  right: 6,
  fontSize: 10,
  color: theme.colors.accentTeal,
  fontWeight: '700',
};

const cellEmoji: object = { fontSize: 22 };

const cellLabel: object = {
  fontSize: 9,
  color: theme.colors.textSecondary,
  fontWeight: '600',
  textTransform: 'uppercase',
  letterSpacing: 0.3,
  textAlign: 'center',
};

const progressSection: object = { gap: 6 };

const progressLabel: object = {
  fontSize: 12,
  color: theme.colors.textSecondary,
  textAlign: 'center',
};

const progressTrack: object = {
  height: 4,
  backgroundColor: '#2A2A3E',
  borderRadius: 2,
  overflow: 'hidden',
};

const progressFill: object = {
  height: 4,
  backgroundColor: theme.colors.primary,
  borderRadius: 2,
};

const miniGrid: object = {
  flexDirection: 'row',
  flexWrap: 'wrap',
  width: 54,
  gap: 4,
};

const miniDot: object = {
  width: 14,
  height: 14,
  borderRadius: 7,
  borderWidth: 1,
};
