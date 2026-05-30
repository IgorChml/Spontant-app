import { Modal, SafeAreaView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { formatDuration } from '@/src/data/activities';
import { useWalletStore } from '@/src/store/wallet-store';
import { useHistoryStore } from '@/src/store/history-store';
import type { Activity } from '@/src/types';

interface BonusActivityModalProps {
  visible: boolean;
  activity: Activity;
  onClose: () => void;
  onComplete: () => void;
}

export function BonusActivityModal({ visible, activity, onClose, onComplete }: BonusActivityModalProps) {
  const handleComplete = () => {
    useWalletStore.getState().awardBonusActivity();
    useHistoryStore.getState().addEntry(activity.name, activity.emoji, true, {
      activityId: activity.id,
      pointsEarned: 3,
    });
    onComplete();
    onClose();
  };

  return (
    <Modal visible={visible} animationType="slide" onRequestClose={onClose}>
      <SafeAreaView style={styles.container}>
        {/* Header */}
        <View style={styles.header}>
          <TouchableOpacity onPress={onClose}>
            <Text style={styles.closeBtn}>✕</Text>
          </TouchableOpacity>
          <View style={styles.bonusBadge}>
            <Text style={styles.bonusBadgeText}>🎁 Aktywność bonusowa</Text>
          </View>
        </View>

        {/* Activity card */}
        <View style={styles.activityCard}>
          <Text style={styles.activityEmoji}>{activity.emoji}</Text>
          <Text style={styles.activityName}>{activity.name}</Text>
          <Text style={styles.activityDuration}>⏱ {formatDuration(activity.durationMin)}</Text>
        </View>

        {/* Info */}
        <View style={styles.infoBox}>
          <Text style={styles.infoTitle}>Aktywność bonusowa</Text>
          <Text style={styles.infoText}>
            Ta aktywność nie zastępuje losowania dnia, ale możesz ją wykonać kiedy chcesz.
            Za ukończenie otrzymasz +3 pkt do portfela.
          </Text>
          <View style={styles.infoRow}>
            <Text style={styles.infoItem}>✓ +3 pkt do portfela</Text>
            <Text style={styles.infoItemNo}>✗ Nie wpływa na streak</Text>
            <Text style={styles.infoItemNo}>✗ Nie liczy się do Bingo</Text>
          </View>
        </View>

        <View style={{ flex: 1 }} />

        <View style={styles.actions}>
          <TouchableOpacity style={styles.completeBtn} onPress={handleComplete}>
            <Text style={styles.completeBtnText}>✓ Zrobiłem to! (+3 pkt)</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.cancelBtn} onPress={onClose}>
            <Text style={styles.cancelBtnText}>Może innym razem</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#111111', padding: 16 },
  header: {
    flexDirection: 'row', alignItems: 'center',
    justifyContent: 'space-between', marginBottom: 20,
  },
  closeBtn: { fontSize: 18, color: '#AAAAAA', padding: 8 },
  bonusBadge: {
    backgroundColor: '#1A1A2E', borderRadius: 20,
    paddingHorizontal: 12, paddingVertical: 5,
    borderWidth: 0.5, borderColor: '#2A2A2E',
  },
  bonusBadgeText: { fontSize: 13, color: '#EF9F27', fontWeight: '500' },
  activityCard: {
    backgroundColor: '#1A1A2E', borderRadius: 16,
    padding: 24, alignItems: 'center', marginBottom: 16,
    borderWidth: 0.5, borderColor: '#2A2A2E',
  },
  activityEmoji: { fontSize: 56, marginBottom: 12 },
  activityName: {
    fontSize: 22, fontWeight: '700', color: '#F5F5F5',
    textAlign: 'center', marginBottom: 8,
  },
  activityDuration: { fontSize: 14, color: '#AAAAAA' },
  infoBox: {
    backgroundColor: '#1C1C1C', borderRadius: 12,
    padding: 14, marginBottom: 16,
  },
  infoTitle: { fontSize: 13, fontWeight: '500', color: '#F5F5F5', marginBottom: 6 },
  infoText: { fontSize: 13, color: '#AAAAAA', lineHeight: 20, marginBottom: 10 },
  infoRow: { gap: 4 },
  infoItem: { fontSize: 12, color: '#1D9E75' },
  infoItemNo: { fontSize: 12, color: '#555555' },
  actions: { gap: 10 },
  completeBtn: {
    backgroundColor: '#EF9F27', borderRadius: 12,
    height: 52, alignItems: 'center', justifyContent: 'center',
  },
  completeBtnText: { fontSize: 16, fontWeight: '600', color: '#111111' },
  cancelBtn: { height: 44, alignItems: 'center', justifyContent: 'center' },
  cancelBtnText: { fontSize: 14, color: '#666666' },
});
