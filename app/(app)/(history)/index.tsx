import { Alert, FlatList, Image, Pressable, Text, TouchableOpacity, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useState } from 'react';
import { format } from 'date-fns';
import { pl } from 'date-fns/locale';
import { useHistoryStore, type HistoryEntry } from '@/src/store/history-store';
import { ShareFromHistoryModal } from '@/src/components/ShareFromHistoryModal';
import { formatRelativeDate } from '@/src/utils/format-date';
import { theme } from '@/src/theme';

function ActivityCard({
  item,
  expanded,
  onToggle,
  onShare,
}: {
  item: HistoryEntry;
  expanded: boolean;
  onToggle: () => void;
  onShare: (entry: HistoryEntry) => void;
}) {
  const removeEntry = useHistoryStore((s) => s.removeEntry);

  const handleLongPress = () => {
    Alert.alert(
      'Usuń aktywność',
      `Usunąć "${item.activity}" z historii?`,
      [
        { text: 'Anuluj', style: 'cancel' },
        { text: 'Usuń', style: 'destructive', onPress: () => removeEntry(item.id) },
      ]
    );
  };

  return (
    <TouchableOpacity
      onPress={onToggle}
      onLongPress={handleLongPress}
      activeOpacity={0.85}
      style={card}
    >
      {/* Card header */}
      <View style={cardHeader}>
        <View style={emojiBox}>
          <Text style={{ fontSize: 18 }}>{item.emoji}</Text>
        </View>

        <View style={{ flex: 1, gap: 3 }}>
          <Text style={actName} numberOfLines={1}>{item.activity}</Text>
          <Text style={actMeta}>Aktywność · {formatRelativeDate(item.timestamp)}</Text>
        </View>

        <View style={{ alignItems: 'flex-end', gap: 5 }}>
          <View style={statusPill}>
            <Text style={statusPillText}>
              {item.completed ? '✓ Zrobione' : '⟳ Pominięte'}
            </Text>
          </View>
          {item.completed && (
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
              <Pressable
                onPress={() => onShare(item)}
                hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
                style={{ padding: 2 }}
              >
                <Text style={{ fontSize: 16 }}>📤</Text>
              </Pressable>
              <Text style={[expandArrow, expanded && expandArrowOpen]}>›</Text>
            </View>
          )}
          {!item.completed && (
            <Text style={[expandArrow, expanded && expandArrowOpen]}>›</Text>
          )}
        </View>
      </View>

      {/* Expanded section */}
      {expanded && (
        <View style={expandedSection}>
          <View style={expandedDivider} />

          <View style={detailRow}>
            <Text style={detailLabel}>📅 Kiedy</Text>
            <Text style={detailValue}>
              {format(new Date(item.timestamp), 'd MMMM yyyy, HH:mm', { locale: pl })}
            </Text>
          </View>

          {item.pointsEarned != null && (
            <View style={detailRow}>
              <Text style={detailLabel}>💰 Punkty</Text>
              <Text style={[detailValue, pointsValue]}>+{item.pointsEarned} pkt</Text>
            </View>
          )}

          {item.verificationLevel != null && (
            <View style={detailRow}>
              <Text style={detailLabel}>✓ Weryfikacja</Text>
              <Text style={detailValue}>
                {'⭐'.repeat(item.verificationLevel)} Poziom {item.verificationLevel}
              </Text>
            </View>
          )}

          {item.verifiedGps && (
            <View style={detailRow}>
              <Text style={detailLabel}>📍 Lokalizacja</Text>
              <Text style={detailValue}>Potwierdzona GPS</Text>
            </View>
          )}

          {item.proofImageUri && (
            <View style={proofImageWrapper}>
              <Image
                source={{ uri: item.proofImageUri }}
                style={proofImage}
                resizeMode="cover"
              />
            </View>
          )}
        </View>
      )}
    </TouchableOpacity>
  );
}

export default function HistoryScreen() {
  const insets = useSafeAreaInsets();
  const entries = useHistoryStore((s) => s.entries);
  const clearAll = useHistoryStore((s) => s.clearAll);
  const [shareEntry, setShareEntry] = useState<HistoryEntry | null>(null);
  const [expandedId, setExpandedId] = useState<string | null>(null);

  const handleClear = () => {
    Alert.alert(
      'Wyczyść historię',
      'Czy na pewno chcesz usunąć całą historię aktywności?',
      [
        { text: 'Anuluj', style: 'cancel' },
        { text: 'Wyczyść', style: 'destructive', onPress: clearAll },
      ]
    );
  };

  return (
    <View style={{ flex: 1, backgroundColor: '#111111' }}>
      <View style={[headerRow, { paddingTop: insets.top + 16 }]}>
        <View style={{ gap: 2 }}>
          <Text style={heading}>Historia</Text>
          <Text style={subtitle}>Twoje ostatnie aktywności</Text>
        </View>
        {entries.length > 0 && (
          <Pressable onPress={handleClear} style={clearBtn}>
            <Text style={clearBtnText}>Wyczyść</Text>
          </Pressable>
        )}
      </View>

      <FlatList
        data={entries}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <ActivityCard
            item={item}
            expanded={expandedId === item.id}
            onToggle={() => setExpandedId(expandedId === item.id ? null : item.id)}
            onShare={setShareEntry}
          />
        )}
        contentContainerStyle={{ paddingHorizontal: 20, gap: 8, paddingBottom: 20 }}
        showsVerticalScrollIndicator={false}
        ListEmptyComponent={
          <View style={emptyContainer}>
            <Text style={{ fontSize: 56 }}>🎲</Text>
            <Text style={emptyText}>Brak historii — czas coś odkryć!</Text>
          </View>
        }
      />

      {shareEntry && (
        <ShareFromHistoryModal
          visible={!!shareEntry}
          entry={shareEntry}
          onClose={() => setShareEntry(null)}
        />
      )}
    </View>
  );
}

// ─── Styles ──────────────────────────────────────────────────────────────────

const headerRow: object = {
  flexDirection: 'row',
  alignItems: 'flex-start',
  justifyContent: 'space-between',
  paddingHorizontal: 20,
  paddingBottom: 12,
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

const clearBtn: object = { paddingTop: 4 };

const clearBtnText: object = {
  fontSize: 13,
  color: theme.colors.destructive,
};

const card: object = {
  backgroundColor: theme.colors.surfaceElevated,
  borderRadius: 12,
  borderWidth: 0.5,
  borderColor: '#2A2A3E',
  padding: 14,
};

const cardHeader: object = {
  flexDirection: 'row',
  alignItems: 'center',
  gap: 12,
};

const emojiBox: object = {
  width: 32,
  height: 32,
  borderRadius: 8,
  backgroundColor: 'rgba(127,119,221,0.15)',
  alignItems: 'center',
  justifyContent: 'center',
};

const actName: object = {
  fontSize: 14,
  fontWeight: '500',
  color: theme.colors.textPrimary,
};

const actMeta: object = {
  fontSize: 9,
  color: theme.colors.primary,
  textTransform: 'uppercase',
  letterSpacing: 0.5,
};

const statusPill: object = {
  backgroundColor: '#2A2A3E',
  borderRadius: 20,
  paddingHorizontal: 8,
  paddingVertical: 4,
};

const statusPillText: object = {
  fontSize: 8,
  color: '#888888',
  fontWeight: '500',
};

const expandArrow: object = {
  fontSize: 18,
  color: '#444444',
  transform: [{ rotate: '90deg' }],
};

const expandArrowOpen: object = {
  transform: [{ rotate: '270deg' }],
};

const expandedSection: object = { paddingTop: 10 };

const expandedDivider: object = {
  height: 0.5,
  backgroundColor: '#2A2A2E',
  marginBottom: 10,
};

const detailRow: object = {
  flexDirection: 'row',
  justifyContent: 'space-between',
  alignItems: 'center',
  paddingVertical: 5,
};

const detailLabel: object = { fontSize: 13, color: '#666666' };
const detailValue: object = { fontSize: 13, color: '#AAAAAA' };
const pointsValue: object = { color: '#EF9F27', fontWeight: '500' };

const proofImageWrapper: object = {
  marginTop: 10,
  borderRadius: 8,
  overflow: 'hidden',
};

const proofImage: object = {
  width: '100%',
  height: 160,
  borderRadius: 8,
};

const emptyContainer: object = {
  alignItems: 'center',
  paddingTop: 100,
  gap: 12,
};

const emptyText: object = {
  fontSize: 15,
  color: theme.colors.textSecondary,
  textAlign: 'center',
};
