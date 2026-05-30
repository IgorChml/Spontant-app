import { Alert, Pressable, ScrollView, Switch, Text, TextInput, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useMemo, useState } from 'react';
import { useHistoryStore } from '@/src/store/history-store';
import { useProfileStore } from '@/src/store/profile-store';
import { useBingoStore } from '@/src/store/bingo-store';
import { useWalletStore } from '@/src/store/wallet-store';
import { useStreakStore } from '@/src/store/streak-store';
import { useAchievementsStore } from '@/src/store/achievements-store';
import { TrophyCollectionModal } from '@/src/components/TrophyCollectionModal';
import { getAllTrophies } from '@/src/lib/trophyMapper';
import { ALL_ACHIEVEMENTS } from '@/src/data/achievements';
import { theme } from '@/src/theme';

function calcStreak(entries: { timestamp: number; completed: boolean }[]): number {
  if (entries.length === 0) return 0;
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  let count = 0;
  let day = new Date(today);
  for (let i = 0; i < 365; i++) {
    const start = day.getTime();
    const end = start + 86400000;
    const had = entries.some((e) => e.timestamp >= start && e.timestamp < end);
    if (had) {
      count++;
      day = new Date(start - 86400000);
    } else {
      break;
    }
  }
  return count;
}

export default function ProfileScreen() {
  const insets = useSafeAreaInsets();
  const entries = useHistoryStore((s) => s.entries);
  const clearAll = useHistoryStore((s) => s.clearAll);
  const { name: profileName, setName } = useProfileStore();
  const [notificationsOn, setNotificationsOn] = useState(false);
  const [nameInput, setNameInput] = useState(profileName);
  const [showTrophies, setShowTrophies] = useState(false);

  const { points, transactions, canAfford, purchaseReroll } = useWalletStore();
  const { archivedCards } = useBingoStore();
  const { currentStreak, longestStreak } = useStreakStore();
  const earnedMap = useAchievementsStore((s) => s.earned);
  const achievements = useMemo(
    () => ALL_ACHIEVEMENTS.map((def) => ({
      ...def,
      earned: !!earnedMap[def.id],
      earnedAt: earnedMap[def.id]?.earnedAt,
    })),
    [earnedMap]
  );

  const total = entries.length;
  const completed = entries.filter((e) => e.completed).length;

  const trophies = getAllTrophies();
  const trophyEarnedCount = trophies.filter((t) => t.earned).length;
  const trophyTotalCount = trophies.length;
  const recentTrophies = useMemo(
    () => trophies.filter((t) => t.earned && t.earnedAt).sort((a, b) => (b.earnedAt ?? 0) - (a.earnedAt ?? 0)).slice(0, 3),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [earnedMap]
  );

  const handlePurchaseReroll = () => {
    Alert.alert(
      'Kup dodatkowe losowanie',
      `Koszt: 5 pkt\nTwoje saldo: ${points} pkt`,
      [
        { text: 'Anuluj', style: 'cancel' },
        {
          text: 'Kup',
          onPress: () => {
            const success = purchaseReroll();
            if (success) {
              Alert.alert('✅ Gotowe!', 'Masz dodatkowe losowanie na dziś.');
            }
          },
        },
      ]
    );
  };

  const handleClear = () => {
    Alert.alert(
      'Wyczyść historię',
      'Czy na pewno chcesz usunąć całą historię?',
      [
        { text: 'Anuluj', style: 'cancel' },
        { text: 'Wyczyść', style: 'destructive', onPress: clearAll },
      ]
    );
  };

  return (
    <View style={safeArea}>
      <ScrollView
        style={{ flex: 1 }}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={[scrollContent, { paddingTop: insets.top + 16 }]}
      >
        {/* Header */}
        <View style={{ gap: 2 }}>
          <Text style={heading}>Profil</Text>
          <Text style={subtitle}>Twój profil i ustawienia</Text>
        </View>

        {/* Streak card */}
        <View style={streakCard}>
          <View style={streakMain}>
            <Text style={streakFlame}>🔥</Text>
            <View>
              <Text style={streakNumber}>{currentStreak}</Text>
              <Text style={streakLabel}>{currentStreak === 1 ? 'dzień z rzędu' : 'dni z rzędu'}</Text>
            </View>
          </View>
          <View style={streakRecord}>
            <Text style={streakRecordLabel}>Rekord</Text>
            <Text style={streakRecordValue}>🔥 {longestStreak} dni</Text>
          </View>
        </View>

        {/* Stats row */}
        <View style={statsRow}>
          <View style={statCard}>
            <Text style={statEmoji}>🎲</Text>
            <Text style={statNum}>{total}</Text>
            <Text style={statLbl}>Wylosowane</Text>
          </View>
          <View style={statCard}>
            <Text style={statEmoji}>✅</Text>
            <Text style={[statNum, { color: theme.colors.accentTeal }]}>{completed}</Text>
            <Text style={statLbl}>Ukończone</Text>
          </View>
          <View style={statCard}>
            <Text style={statEmoji}>💰</Text>
            <Text style={[statNum, { color: theme.colors.accentAmber }]}>{points}</Text>
            <Text style={statLbl}>Punkty</Text>
          </View>
        </View>

        {/* Achievement gallery */}
        {/* Trophy collection entry */}
        <View>
          <Pressable
            style={({ pressed }) => [trophyEntry, pressed && { opacity: 0.8 }]}
            onPress={() => setShowTrophies(true)}
          >
            <View style={trophyEntryLeft}>
              <Text style={trophyEntryIcon}>🏆</Text>
              <View>
                <Text style={trophyEntryTitle}>Kolekcja trofeów</Text>
                <Text style={trophyEntrySubtitle}>{trophyEarnedCount} / {trophyTotalCount} zdobytych</Text>
              </View>
            </View>
            <Text style={trophyEntryArrow}>›</Text>
          </Pressable>

          {recentTrophies.length > 0 && (
            <View style={recentTrophiesRow}>
              {recentTrophies.map((t) => (
                <Text key={t.id} style={recentTrophyEmoji}>{t.emoji}</Text>
              ))}
              {trophyEarnedCount > 3 && (
                <Text style={recentMore}>+{trophyEarnedCount - 3}</Text>
              )}
            </View>
          )}
        </View>

        <TrophyCollectionModal visible={showTrophies} onClose={() => setShowTrophies(false)} />

        {/* Wallet */}
        <View style={{ gap: 10 }}>
          <Text style={sectionLabel}>💰 PORTFEL</Text>
          <View style={walletCard}>
            <Text style={walletLabel}>Twoje punkty</Text>
            <Text style={walletBalance}>{points} pkt</Text>
            <Pressable
              style={({ pressed }) => [rerollBtn, !canAfford(5) && rerollBtnDisabled, pressed && { opacity: 0.8 }]}
              onPress={handlePurchaseReroll}
              disabled={!canAfford(5)}
            >
              <Text style={rerollBtnText}>🎲 Kup dodatkowe losowanie — 5 pkt</Text>
            </Pressable>
            {!canAfford(5) && (
              <Text style={rerollHint}>Potrzebujesz jeszcze {5 - points} pkt</Text>
            )}
          </View>

          {transactions.slice(0, 5).map((txn) => (
            <View key={txn.id} style={txnRow}>
              <Text style={txnDesc} numberOfLines={1}>{txn.description}</Text>
              <Text style={[txnAmount, txn.amount > 0 ? txnPositive : txnNegative]}>
                {txn.amount > 0 ? '+' : ''}{txn.amount} pkt
              </Text>
            </View>
          ))}
        </View>

        {/* Settings */}
        <View style={{ gap: 10 }}>
          <Text style={sectionLabel}>USTAWIENIA</Text>
          <View style={settingsCard}>
            <View style={settingsRow}>
              <Text style={settingsLabel}>🔔 Powiadomienia</Text>
              <Switch
                value={notificationsOn}
                onValueChange={setNotificationsOn}
                trackColor={{ true: theme.colors.primary, false: '#3a3a3a' }}
                thumbColor="#ffffff"
              />
            </View>

            <View style={divider} />

            <Pressable
              style={({ pressed }) => [settingsRow, pressed && { opacity: 0.6 }]}
              onPress={handleClear}
              disabled={total === 0}
            >
              <Text style={[settingsLabel, { color: total > 0 ? theme.colors.destructive : theme.colors.textTertiary }]}>
                🗑️ Wyczyść historię
              </Text>
            </Pressable>

            <View style={divider} />

            <View style={divider} />

            <View style={nameRow}>
              <Text style={settingsLabel}>👤 Imię (w wyzwaniach)</Text>
              <TextInput
                value={nameInput}
                onChangeText={setNameInput}
                onBlur={() => setName(nameInput)}
                placeholder="Wpisz imię"
                placeholderTextColor={theme.colors.textTertiary}
                style={nameInput_}
                returnKeyType="done"
                maxLength={24}
              />
            </View>

            <View style={divider} />

            <View style={settingsRow}>
              <Text style={settingsLabel}>ℹ️ Informacje o aplikacji</Text>
              <Text style={settingsValue}>Spontan v1.0</Text>
            </View>
          </View>
        </View>

        {/* Bingo Archive */}
        {archivedCards.length > 0 && (
          <View style={{ gap: 10 }}>
            <Text style={sectionLabel}>🏆 ARCHIWUM BINGO</Text>
            {archivedCards.map((archived) => (
              <View key={archived.id} style={archiveCard}>
                <View style={archiveHeader}>
                  <Text style={archiveMonth}>{archived.monthLabel}</Text>
                  <Text style={archivePoints}>+{archived.earnedPoints} pkt</Text>
                </View>
                <View style={miniGrid}>
                  {archived.cells.map((cell) => (
                    <View
                      key={cell.id}
                      style={[miniCell, cell.completed && miniCellDone]}
                    >
                      <Text style={miniCellEmoji}>{cell.emoji}</Text>
                    </View>
                  ))}
                </View>
                <Text style={archiveSub}>
                  {archived.cells.filter((c) => c.completed).length}/9 pól
                  {archived.badgeEarned ? ' · 🏆 Pełna karta!' : ''}
                  {' · '}{archived.completedLines.length} linii
                </Text>
              </View>
            ))}
          </View>
        )}
      </ScrollView>
    </View>
  );
}

const safeArea: object = {
  flex: 1,
  backgroundColor: '#111111',
};

const scrollContent: object = {
  paddingHorizontal: 20,
  paddingBottom: 32,
  gap: 24,
};

const heading: object = {
  fontSize: 22,
  fontWeight: '500',
  letterSpacing: -0.5,
  color: theme.colors.textPrimary,
};

const subtitle: object = {
  fontSize: 13,
  color: theme.colors.textSecondary,
  lineHeight: 20,
};

const statsRow: object = {
  flexDirection: 'row',
  gap: 8,
};

const statCard: object = {
  flex: 1,
  backgroundColor: theme.colors.surfaceElevated,
  borderRadius: 12,
  borderWidth: 0.5,
  borderColor: '#2A2A3E',
  padding: 12,
  alignItems: 'center',
  gap: 4,
};

const statEmoji: object = { fontSize: 22 };

const statNum: object = {
  fontSize: 24,
  fontWeight: '700',
  color: theme.colors.textPrimary,
  fontVariant: ['tabular-nums'],
};

const statLbl: object = {
  fontSize: 9,
  color: theme.colors.textSecondary,
  textAlign: 'center',
  textTransform: 'uppercase',
  letterSpacing: 0.5,
};

const sectionLabel: object = {
  fontSize: 11,
  fontWeight: '700',
  color: theme.colors.textTertiary,
  textTransform: 'uppercase',
  letterSpacing: 0.66,
};

const settingsCard: object = {
  backgroundColor: theme.colors.surfaceElevated,
  borderRadius: 12,
  borderWidth: 0.5,
  borderColor: '#2A2A3E',
  overflow: 'hidden',
};

const settingsRow: object = {
  flexDirection: 'row',
  alignItems: 'center',
  justifyContent: 'space-between',
  paddingHorizontal: 16,
  paddingVertical: 14,
};

const settingsLabel: object = {
  fontSize: 14,
  color: theme.colors.textPrimary,
};

const settingsValue: object = {
  fontSize: 13,
  color: theme.colors.textSecondary,
};

const divider: object = {
  height: 0.5,
  backgroundColor: '#2A2A3E',
  marginHorizontal: 16,
};

const verifCard: object = {
  backgroundColor: theme.colors.surfaceElevated,
  borderRadius: 12,
  borderWidth: 0.5,
  borderColor: '#2A2A3E',
  padding: 14,
  gap: 10,
};

const verifRow: object = {
  flexDirection: 'row',
  alignItems: 'center',
  gap: 8,
};

const verifLabel: object = {
  fontSize: 11,
  fontWeight: '600',
  width: 90,
};

const verifBarTrack: object = {
  flex: 1,
  height: 4,
  backgroundColor: '#2A2A3E',
  borderRadius: 2,
  overflow: 'hidden',
};

const verifBarFill: object = {
  height: 4,
  borderRadius: 2,
};

const verifCount: object = {
  fontSize: 12,
  fontWeight: '700',
  color: theme.colors.textSecondary,
  width: 24,
  textAlign: 'right',
};

const verifMotivation: object = {
  fontSize: 12,
  color: theme.colors.textTertiary,
  textAlign: 'center',
  paddingTop: 4,
};

const nameRow: object = {
  flexDirection: 'row',
  alignItems: 'center',
  justifyContent: 'space-between',
  paddingHorizontal: 16,
  paddingVertical: 12,
  gap: 12,
};

const nameInput_: object = {
  flex: 1,
  fontSize: 14,
  color: theme.colors.textPrimary,
  textAlign: 'right',
};

// ─── Streak styles ────────────────────────────────────────────────────────────

const streakCard: object = {
  backgroundColor: '#1A1A2E',
  borderRadius: 12,
  padding: 16,
  flexDirection: 'row',
  justifyContent: 'space-between',
  alignItems: 'center',
  borderWidth: 0.5,
  borderColor: '#2A2A2E',
};
const streakMain: object = { flexDirection: 'row', alignItems: 'center', gap: 12 };
const streakFlame: object = { fontSize: 36 };
const streakNumber: object = { fontSize: 32, fontWeight: '700', color: '#EF9F27' };
const streakLabel: object = { fontSize: 13, color: '#AAAAAA' };
const streakRecord: object = { alignItems: 'flex-end' };
const streakRecordLabel: object = { fontSize: 11, color: '#666666' };
const streakRecordValue: object = { fontSize: 14, fontWeight: '500', color: '#F5F5F5' };

// ─── Achievement styles ───────────────────────────────────────────────────────

const achievementSection: object = { marginBottom: 12 };
const achievementCatLabel: object = { fontSize: 12, fontWeight: '500', color: '#AAAAAA', marginBottom: 6 };
const achievementRow: object = { flexDirection: 'row', flexWrap: 'wrap', gap: 6 };
const achievementBadge: object = {
  width: '30%',
  backgroundColor: '#1A1A2E',
  borderRadius: 10,
  padding: 8,
  alignItems: 'center',
  borderWidth: 0.5,
  borderColor: theme.colors.primary,
};
const badgeLocked: object = { backgroundColor: '#151515', borderColor: '#2A2A2E' };
const badgeEmoji: object = { fontSize: 20, marginBottom: 3 };
const badgeEmojiLocked: object = { opacity: 0.3 };
const badgeTitle: object = { fontSize: 10, color: '#F5F5F5', textAlign: 'center', fontWeight: '500' };
const badgeTitleLocked: object = { color: '#444444' };
const badgePts: object = { fontSize: 9, color: '#EF9F27', marginTop: 2 };
const badgeThreshold: object = { fontSize: 9, color: '#444444', textAlign: 'center', marginTop: 2 };

// ─── Trophy entry styles ──────────────────────────────────────────────────────

const trophyEntry: object = {
  backgroundColor: '#1A1A2E', borderRadius: 12,
  padding: 14, flexDirection: 'row',
  alignItems: 'center', justifyContent: 'space-between',
  borderWidth: 0.5, borderColor: '#2A2A2E', marginBottom: 8,
};
const trophyEntryLeft: object = { flexDirection: 'row', alignItems: 'center', gap: 12 };
const trophyEntryIcon: object = { fontSize: 24 };
const trophyEntryTitle: object = { fontSize: 15, fontWeight: '500', color: '#F5F5F5' };
const trophyEntrySubtitle: object = { fontSize: 12, color: '#666666', marginTop: 2 };
const trophyEntryArrow: object = { fontSize: 20, color: '#444444' };
const recentTrophiesRow: object = { flexDirection: 'row', gap: 6, paddingHorizontal: 4, marginBottom: 4 };
const recentTrophyEmoji: object = { fontSize: 22 };
const recentMore: object = { fontSize: 14, color: '#666666', alignSelf: 'center' };

// ─── Wallet styles ────────────────────────────────────────────────────────────

const walletCard: object = {
  backgroundColor: theme.colors.surfaceElevated,
  borderRadius: 12,
  padding: 16,
  borderWidth: 0.5,
  borderColor: '#2A2A3E',
};

const walletLabel: object = {
  fontSize: 13,
  color: theme.colors.textSecondary,
  marginBottom: 4,
};

const walletBalance: object = {
  fontSize: 36,
  fontWeight: '700',
  color: '#EF9F27',
  marginBottom: 16,
};

const rerollBtn: object = {
  backgroundColor: theme.colors.primary,
  borderRadius: 10,
  padding: 12,
  alignItems: 'center',
};

const rerollBtnDisabled: object = {
  backgroundColor: '#333333',
};

const rerollBtnText: object = {
  fontSize: 14,
  color: '#F5F5F5',
  fontWeight: '500',
};

const rerollHint: object = {
  fontSize: 12,
  color: theme.colors.textTertiary,
  textAlign: 'center',
  marginTop: 6,
};

const txnRow: object = {
  flexDirection: 'row',
  justifyContent: 'space-between',
  paddingVertical: 8,
  borderBottomWidth: 0.5,
  borderBottomColor: '#2A2A3E',
};

const txnDesc: object = {
  fontSize: 13,
  color: theme.colors.textSecondary,
  flex: 1,
};

const txnAmount: object = {
  fontSize: 13,
  fontWeight: '500',
};

const txnPositive: object = {
  color: theme.colors.accentTeal,
};

const txnNegative: object = {
  color: theme.colors.destructive,
};

// ─── Archive styles ───────────────────────────────────────────────────────────

const archiveCard: object = {
  backgroundColor: theme.colors.surfaceElevated,
  borderRadius: 12,
  padding: 14,
  borderWidth: 0.5,
  borderColor: '#2A2A3E',
};

const archiveHeader: object = {
  flexDirection: 'row',
  justifyContent: 'space-between',
  marginBottom: 10,
};

const archiveMonth: object = {
  fontSize: 14,
  fontWeight: '500',
  color: theme.colors.textPrimary,
};

const archivePoints: object = {
  fontSize: 14,
  fontWeight: '500',
  color: '#EF9F27',
};

const miniGrid: object = {
  flexDirection: 'row',
  flexWrap: 'wrap',
  gap: 4,
  marginBottom: 8,
};

const miniCell: object = {
  width: '30%',
  aspectRatio: 1,
  backgroundColor: '#111111',
  borderRadius: 6,
  borderWidth: 0.5,
  borderColor: '#2A2A3E',
  alignItems: 'center',
  justifyContent: 'center',
};

const miniCellDone: object = {
  backgroundColor: '#2D2A4E',
  borderColor: theme.colors.primary,
};

const miniCellEmoji: object = {
  fontSize: 16,
};

const archiveSub: object = {
  fontSize: 12,
  color: theme.colors.textTertiary,
};
