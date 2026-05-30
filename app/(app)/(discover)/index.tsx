import { useEffect, useState } from 'react';
import { Modal, Pressable, ScrollView, Text, TextInput, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { ACTIVITIES } from '@/src/data/activities';
import { useHistoryStore } from '@/src/store/history-store';
import { useBingoStore } from '@/src/store/bingo-store';
import { BingoCard, BingoMiniPreview } from '@/src/components/BingoCard';
import { BonusActivityModal } from '@/src/components/BonusActivityModal';
import type { Activity, ActivityCategory } from '@/src/types';
import { theme } from '@/src/theme';

const CATEGORIES: Array<{ emoji: string; label: string; cats: ActivityCategory[] }> = [
  { emoji: '🎨', label: 'Kreatywne', cats: ['indoor_creative', 'hidden_gem'] },
  { emoji: '⚽', label: 'Sport', cats: ['outdoor_active'] },
  { emoji: '🌿', label: 'Na zewnątrz', cats: ['outdoor_passive', 'outdoor_active'] },
  { emoji: '📚', label: 'Nauka', cats: ['solo_discovery', 'indoor_creative'] },
  { emoji: '💼', label: 'Biurowe', cats: [] },
  { emoji: '⚡', label: 'Do 15 min', cats: ['quick_escape', 'office_break'] },
];

export default function DiscoverScreen() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const addEntry = useHistoryStore((s) => s.addEntry);
  const { card: bingoCard, ensureCard } = useBingoStore();
  const [selectedCat, setSelectedCat] = useState<string | null>(null);
  const [search, setSearch] = useState('');
  const [showBingoModal, setShowBingoModal] = useState(false);
  const [bonusActivity, setBonusActivity] = useState<Activity | null>(null);

  useEffect(() => { ensureCard(); }, [ensureCard]);

  const completedCount = bingoCard?.cells.filter((c) => c.completed).length ?? 0;

  const filtered: Activity[] = (() => {
    let list: Activity[] = [...ACTIVITIES];
    if (selectedCat !== null) {
      const cat = CATEGORIES.find((c) => c.label === selectedCat);
      if (cat) {
        if (selectedCat === 'Biurowe') {
          list = list.filter((a) => a.officeWorkerFriendly);
        } else if (selectedCat === 'Do 15 min') {
          list = list.filter((a) => a.durationMin <= 15);
        } else {
          list = list.filter((a) => cat.cats.includes(a.category));
        }
      }
    }
    if (search.trim()) {
      const q = search.toLowerCase();
      list = list.filter((a) => a.name.toLowerCase().includes(q));
    }
    return list;
  })();

  const handleActivityPress = (act: Activity) => {
    addEntry(act.name, act.emoji, false);
    router.push({ pathname: '/activity', params: { minutes: String(act.durationMin) } });
  };

  const toggleCategory = (label: string) => {
    setSelectedCat((prev) => (prev === label ? null : label));
  };

  return (
    <View style={[container, { paddingTop: insets.top + 16 }]}>
      <ScrollView
        style={{ flex: 1 }}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={scrollContent}
        keyboardShouldPersistTaps="handled"
      >
        <View style={{ gap: 2 }}>
          <Text style={heading}>Odkryj</Text>
          <Text style={subtitle}>Nowe aktywności dla Ciebie</Text>
        </View>

        {/* Bonus info chip */}
        <View style={bonusInfoChip}>
          <Text style={bonusInfoText}>
            🎁 Aktywności tutaj są bonusowe — nie zastępują losowania dnia
          </Text>
        </View>

        {/* Bingo preview */}
        {bingoCard && (
          <Pressable
            style={({ pressed }) => [bingoPreview, pressed && { opacity: 0.8 }]}
            onPress={() => setShowBingoModal(true)}
          >
            <View style={{ flex: 1, gap: 3 }}>
              <Text style={bingoPreviewTitle}>🎯 Bingo miesiąca</Text>
              <Text style={bingoProgress}>{completedCount}/9 kategorii odkrytych</Text>
            </View>
            <BingoMiniPreview cells={bingoCard.cells} />
            <Text style={{ color: theme.colors.textTertiary, fontSize: 18 }}>›</Text>
          </Pressable>
        )}

        <View style={searchBar}>
          <TextInput
            placeholder="🔍 Szukaj aktywności..."
            placeholderTextColor={theme.colors.textTertiary}
            style={searchInput}
            value={search}
            onChangeText={setSearch}
            returnKeyType="search"
          />
        </View>

        <View style={{ gap: 8 }}>
          <Text style={sectionLabel}>KATEGORIE</Text>
          <View style={grid}>
            {CATEGORIES.map((cat) => {
              const active = selectedCat === cat.label;
              return (
                <Pressable
                  key={cat.label}
                  style={({ pressed }) => [
                    categoryCard,
                    active && activeCatCard,
                    pressed && { opacity: 0.75 },
                  ]}
                  onPress={() => toggleCategory(cat.label)}
                >
                  <Text style={catEmoji}>{cat.emoji}</Text>
                  <Text style={[catLabel, active && activeCatLabel]}>{cat.label}</Text>
                </Pressable>
              );
            })}
          </View>
        </View>

        {(selectedCat !== null || search.trim() !== '') && (
          <View style={{ gap: 8 }}>
            <Text style={sectionLabel}>
              {filtered.length > 0 ? `${filtered.length} AKTYWNOŚCI` : 'BRAK WYNIKÓW'}
            </Text>
            {filtered.map((act) => (
              <Pressable
                key={act.id}
                style={[actRow]}
                onPress={() => setBonusActivity(act)}
              >
                <View style={actIconBox}>
                  <Text style={{ fontSize: 20 }}>{act.emoji}</Text>
                </View>
                <View style={{ flex: 1, gap: 2 }}>
                  <Text style={actName}>{act.name}</Text>
                  <Text style={actMeta}>
                    {act.durationMin} min
                    {act.requiresLocation ? ' · 📍' : ''}
                    {act.officeWorkerFriendly ? ' · 💼' : ''}
                  </Text>
                </View>
                <View style={bonusBtn}>
                  <Text style={bonusBtnText}>🎁 +3 pkt</Text>
                </View>
              </Pressable>
            ))}
          </View>
        )}

        {selectedCat === null && search.trim() === '' && (
          <View style={{ alignItems: 'center', paddingVertical: 24 }}>
            <Text style={{ fontSize: 13, color: theme.colors.textTertiary }}>
              ✨ {ACTIVITIES.length} aktywności · wybierz kategorię lub wyszukaj
            </Text>
          </View>
        )}
      </ScrollView>

      {/* Full bingo card modal */}
      <Modal
        visible={showBingoModal}
        transparent
        animationType="slide"
        onRequestClose={() => setShowBingoModal(false)}
      >
        <View style={bingoModalOverlay}>
          <View style={bingoModalContent}>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
              <Text style={{ fontSize: 16, fontWeight: '700', color: theme.colors.textPrimary }}>
                Karta Bingo
              </Text>
              <Pressable onPress={() => setShowBingoModal(false)}>
                <Text style={{ fontSize: 14, color: theme.colors.textTertiary }}>Zamknij</Text>
              </Pressable>
            </View>
            {bingoCard && <BingoCard card={bingoCard} />}
          </View>
        </View>
      </Modal>

      {bonusActivity && (
        <BonusActivityModal
          visible={!!bonusActivity}
          activity={bonusActivity}
          onClose={() => setBonusActivity(null)}
          onComplete={() => setBonusActivity(null)}
        />
      )}
    </View>
  );
}

const container: object = { flex: 1, backgroundColor: '#111111' };
const scrollContent: object = { paddingHorizontal: 20, paddingBottom: 24, gap: 20 };
const heading: object = { fontSize: 22, fontWeight: '500', letterSpacing: -0.5, color: theme.colors.textPrimary };
const subtitle: object = { fontSize: 13, color: theme.colors.textSecondary, lineHeight: 20 };
const searchBar: object = { backgroundColor: theme.colors.surface, borderRadius: 20, paddingHorizontal: 16, paddingVertical: 11, width: '100%' };
const searchInput: object = { fontSize: 14, color: theme.colors.textPrimary };
const sectionLabel: object = { fontSize: 11, fontWeight: '700', color: theme.colors.textTertiary, textTransform: 'uppercase', letterSpacing: 0.66 };
const grid: object = { flexDirection: 'row', flexWrap: 'wrap', gap: 8 };
const categoryCard: object = { width: '48%', aspectRatio: 1.3, backgroundColor: theme.colors.surfaceElevated, borderRadius: 10, borderWidth: 0.5, borderColor: '#2A2A3E', padding: 12, gap: 6, justifyContent: 'flex-end' };
const activeCatCard: object = { borderColor: theme.colors.primary, borderWidth: 1.5 };
const catEmoji: object = { fontSize: 26 };
const catLabel: object = { fontSize: 14, fontWeight: '500', color: theme.colors.textPrimary };
const activeCatLabel: object = { color: theme.colors.primary };
const actRow: object = { flexDirection: 'row', alignItems: 'center', gap: 12, backgroundColor: theme.colors.surfaceElevated, borderRadius: 12, borderWidth: 0.5, borderColor: '#2A2A3E', padding: 14 };
const actIconBox: object = { width: 36, height: 36, borderRadius: 8, backgroundColor: 'rgba(127,119,221,0.12)', alignItems: 'center', justifyContent: 'center' };
const actName: object = { fontSize: 14, fontWeight: '500', color: theme.colors.textPrimary };
const actMeta: object = { fontSize: 11, color: theme.colors.textSecondary };
const bonusInfoChip: object = {
  backgroundColor: '#1A1A2E',
  borderRadius: 8,
  padding: 10,
  borderWidth: 0.5,
  borderColor: '#2A2A2E',
};
const bonusInfoText: object = { fontSize: 12, color: '#AAAAAA', textAlign: 'center' };
const bonusBtn: object = {
  backgroundColor: '#1A1A2E',
  borderRadius: 8,
  paddingHorizontal: 10,
  paddingVertical: 6,
  borderWidth: 0.5,
  borderColor: '#EF9F27',
};
const bonusBtnText: object = { fontSize: 12, color: '#EF9F27', fontWeight: '500' };

const bingoPreview: object = {
  flexDirection: 'row',
  alignItems: 'center',
  gap: 12,
  backgroundColor: theme.colors.surfaceElevated,
  borderRadius: 14,
  borderWidth: 0.5,
  borderColor: theme.colors.primary,
  padding: 14,
};
const bingoPreviewTitle: object = {
  fontSize: 14,
  fontWeight: '700',
  color: theme.colors.textPrimary,
};
const bingoProgress: object = {
  fontSize: 12,
  color: theme.colors.primary,
};
const bingoModalOverlay: object = {
  flex: 1,
  backgroundColor: 'rgba(0,0,0,0.85)',
  justifyContent: 'flex-end',
};
const bingoModalContent: object = {
  backgroundColor: '#111111',
  borderTopLeftRadius: 24,
  borderTopRightRadius: 24,
  padding: 20,
  paddingBottom: 36,
};
