import { format } from 'date-fns';
import { pl } from 'date-fns/locale';
import { useState } from 'react';
import { Modal, SafeAreaView, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { useBingoStore } from '@/src/store/bingo-store';
import { getAllTrophies } from '@/src/lib/trophyMapper';

interface TrophyCollectionModalProps {
  visible: boolean;
  onClose: () => void;
}

type Tab = 'all' | 'bingo' | 'achievement';

export function TrophyCollectionModal({ visible, onClose }: TrophyCollectionModalProps) {
  const [activeTab, setActiveTab] = useState<Tab>('all');

  const { archivedCards, card } = useBingoStore();

  const trophies = getAllTrophies();
  const filteredTrophies = activeTab === 'all'
    ? trophies
    : trophies.filter((t) => t.source === activeTab);

  const earnedCount = trophies.filter((t) => t.earned).length;
  const totalCount = trophies.length;
  const totalPoints = trophies.filter((t) => t.earned).reduce((s, t) => s + t.pointsAwarded, 0);

  const cardsWithProgress = [
    ...(card && card.earnedPoints > 0 ? [card] : []),
    ...archivedCards,
  ];

  const TABS: Array<{ key: Tab; label: string }> = [
    { key: 'all', label: 'Wszystkie' },
    { key: 'bingo', label: 'Bingo' },
    { key: 'achievement', label: 'Osiągnięcia' },
  ];

  return (
    <Modal
      visible={visible}
      animationType="slide"
      presentationStyle="pageSheet"
      onRequestClose={onClose}
    >
      <SafeAreaView style={styles.container}>
        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.headerTitle}>🏆 Kolekcja trofeów</Text>
          <TouchableOpacity onPress={onClose} style={styles.closeBtn}>
            <Text style={styles.closeBtnText}>Zamknij</Text>
          </TouchableOpacity>
        </View>

        {/* Stats */}
        <View style={styles.statsRow}>
          <View style={styles.statCard}>
            <Text style={styles.statValue}>{earnedCount}</Text>
            <Text style={styles.statLabel}>zdobyte</Text>
          </View>
          <View style={styles.statCard}>
            <Text style={styles.statValue}>{totalCount}</Text>
            <Text style={styles.statLabel}>dostępne</Text>
          </View>
          <View style={styles.statCard}>
            <Text style={[styles.statValue, { color: '#EF9F27' }]}>{totalPoints}</Text>
            <Text style={styles.statLabel}>pkt zdobyte</Text>
          </View>
        </View>

        {/* Tabs */}
        <View style={styles.tabRow}>
          {TABS.map((tab) => (
            <TouchableOpacity
              key={tab.key}
              style={[styles.tab, activeTab === tab.key && styles.tabActive]}
              onPress={() => setActiveTab(tab.key)}
            >
              <Text style={[styles.tabText, activeTab === tab.key && styles.tabTextActive]}>
                {tab.label}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        {/* Trophy grid */}
        <ScrollView showsVerticalScrollIndicator={false}>
          <View style={styles.grid}>
            {filteredTrophies.map((trophy) => (
              <View
                key={trophy.id}
                style={[styles.trophyCard, !trophy.earned && styles.trophyCardLocked]}
              >
                <Text style={[styles.trophyEmoji, !trophy.earned && styles.emojiLocked]}>
                  {trophy.earned ? trophy.emoji : '🔒'}
                </Text>
                <Text
                  style={[styles.trophyTitle, !trophy.earned && styles.titleLocked]}
                  numberOfLines={2}
                >
                  {trophy.title}
                </Text>
                <Text style={styles.trophyDesc} numberOfLines={1}>
                  {trophy.description}
                </Text>
                {trophy.earned && (
                  <Text style={styles.trophyPts}>+{trophy.pointsAwarded} pkt</Text>
                )}
                {trophy.earned && trophy.earnedAt && (
                  <Text style={styles.trophyDate}>
                    {format(new Date(trophy.earnedAt), 'd MMM', { locale: pl })}
                  </Text>
                )}
              </View>
            ))}
          </View>

          {/* Bingo history section */}
          {(activeTab === 'bingo' || activeTab === 'all') && cardsWithProgress.length > 0 && (
            <View style={styles.bingoHistorySection}>
              <Text style={styles.sectionTitle}>Historia kart Bingo</Text>
              {cardsWithProgress.map((c) => (
                <View key={c.id} style={styles.bingoHistoryCard}>
                  <View style={styles.bingoHistoryHeader}>
                    <Text style={styles.bingoMonth}>{c.monthLabel ?? c.id}</Text>
                    <Text style={styles.bingoPoints}>+{c.earnedPoints} pkt</Text>
                  </View>
                  <Text style={styles.bingoStats}>
                    {c.cells.filter((cell) => cell.completed).length}/9 pól
                    {c.badgeEarned ? ' · 🏆 Pełna karta' : ''}
                    {' · '}{c.completedLines.length} linii
                  </Text>
                </View>
              ))}
            </View>
          )}
        </ScrollView>
      </SafeAreaView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#111111' },
  header: {
    flexDirection: 'row', justifyContent: 'space-between',
    alignItems: 'center', padding: 16, paddingBottom: 12,
  },
  headerTitle: { fontSize: 18, fontWeight: '700', color: '#F5F5F5' },
  closeBtn: { padding: 8 },
  closeBtnText: { fontSize: 15, color: '#7F77DD' },
  statsRow: {
    flexDirection: 'row', gap: 10, paddingHorizontal: 16, marginBottom: 16,
  },
  statCard: {
    flex: 1, backgroundColor: '#1A1A2E', borderRadius: 10,
    padding: 10, alignItems: 'center',
    borderWidth: 0.5, borderColor: '#2A2A2E',
  },
  statValue: { fontSize: 22, fontWeight: '700', color: '#F5F5F5' },
  statLabel: { fontSize: 11, color: '#666666', marginTop: 2 },
  tabRow: { flexDirection: 'row', paddingHorizontal: 16, gap: 8, marginBottom: 16 },
  tab: {
    flex: 1, paddingVertical: 8, borderRadius: 8,
    backgroundColor: '#1C1C1C', alignItems: 'center',
    borderWidth: 0.5, borderColor: '#2A2A2E',
  },
  tabActive: { backgroundColor: '#7F77DD', borderColor: '#7F77DD' },
  tabText: { fontSize: 13, color: '#666666' },
  tabTextActive: { color: '#F5F5F5', fontWeight: '500' },
  grid: {
    flexDirection: 'row', flexWrap: 'wrap',
    gap: 10, paddingHorizontal: 16, paddingBottom: 16,
  },
  trophyCard: {
    width: '30%', backgroundColor: '#1A1A2E',
    borderRadius: 12, padding: 10, alignItems: 'center',
    borderWidth: 1, borderColor: '#7F77DD', minHeight: 110,
  },
  trophyCardLocked: {
    backgroundColor: '#151515', borderColor: '#2A2A2E', borderWidth: 0.5,
  },
  trophyEmoji: { fontSize: 28, marginBottom: 5 },
  emojiLocked: { opacity: 0.25 },
  trophyTitle: {
    fontSize: 11, fontWeight: '500', color: '#F5F5F5',
    textAlign: 'center', lineHeight: 15,
  },
  titleLocked: { color: '#333333' },
  trophyDesc: { fontSize: 10, color: '#555555', textAlign: 'center', marginTop: 2 },
  trophyPts: { fontSize: 10, color: '#EF9F27', marginTop: 3 },
  trophyDate: { fontSize: 10, color: '#444444', marginTop: 1 },
  sectionTitle: {
    fontSize: 13, fontWeight: '500', color: '#AAAAAA',
    paddingHorizontal: 16, marginBottom: 10,
  },
  bingoHistorySection: { paddingBottom: 32 },
  bingoHistoryCard: {
    marginHorizontal: 16, marginBottom: 8,
    backgroundColor: '#1A1A2E', borderRadius: 10,
    padding: 12, borderWidth: 0.5, borderColor: '#2A2A2E',
  },
  bingoHistoryHeader: {
    flexDirection: 'row', justifyContent: 'space-between', marginBottom: 4,
  },
  bingoMonth: { fontSize: 14, fontWeight: '500', color: '#F5F5F5' },
  bingoPoints: { fontSize: 14, fontWeight: '500', color: '#EF9F27' },
  bingoStats: { fontSize: 12, color: '#666666' },
});
