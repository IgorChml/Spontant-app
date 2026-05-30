import { ActivityIndicator, Modal, Pressable, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { ACTIVITIES } from '@/src/data/activities';
import { useProofCard } from './ProofCard/useProofCard';
import { ProofCardView, CARD_WIDTH, CARD_HEIGHT } from './ProofCard/ProofCardView';
import type { HistoryEntry } from '@/src/store/history-store';
import type { Activity } from '@/src/types';
import { theme } from '@/src/theme';

const SCALE = 0.82;

interface ShareFromHistoryModalProps {
  visible: boolean;
  entry: HistoryEntry;
  onClose: () => void;
}

function entryToActivity(entry: HistoryEntry): Activity {
  return (
    ACTIVITIES.find((a) => a.name === entry.activity) ?? {
      id: 'history',
      name: entry.activity,
      emoji: entry.emoji,
      category: 'outdoor_active' as const,
      durationMin: 30,
      requiresLocation: false,
      officeWorkerFriendly: false,
      indoorOnly: false,
    }
  );
}

export function ShareFromHistoryModal({
  visible,
  entry,
  onClose,
}: ShareFromHistoryModalProps) {
  const insets = useSafeAreaInsets();
  const activity = entryToActivity(entry);

  const { cardRef, userPhoto, isSharing, isSaving, takePhoto, pickFromGallery, shareCard, saveCard, reset } =
    useProofCard(entry.proofImageUri);

  const handleClose = () => {
    reset();
    onClose();
  };

  return (
    <Modal
      visible={visible}
      animationType="slide"
      transparent={false}
      statusBarTranslucent
      onRequestClose={handleClose}
    >
      <View style={[overlay, { paddingTop: insets.top + 16, paddingBottom: insets.bottom + 20 }]}>
        {/* Header */}
        <View style={headerRow}>
          <Text style={headerTitle}>Udostępnij aktywność 📤</Text>
          <Pressable onPress={handleClose} hitSlop={10}>
            <Text style={closeX}>✕</Text>
          </Pressable>
        </View>

        {/* Card preview */}
        <View style={cardWrapper}>
          <View
            style={{
              width: CARD_WIDTH * SCALE,
              height: CARD_HEIGHT * SCALE,
              overflow: 'hidden',
              borderRadius: 20,
            }}
          >
            <View
              style={{
                width: CARD_WIDTH,
                height: CARD_HEIGHT,
                transform: [
                  { translateX: -(CARD_WIDTH * (1 - SCALE)) / 2 },
                  { translateY: -(CARD_HEIGHT * (1 - SCALE)) / 2 },
                  { scale: SCALE },
                ],
              }}
            >
              <ProofCardView
                ref={cardRef}
                activity={activity}
                userPhoto={userPhoto}
              />
            </View>
          </View>
        </View>

        {/* Photo add buttons */}
        <View style={photoRow}>
          <Pressable
            style={({ pressed }) => [photoBtn, pressed && { opacity: 0.7 }]}
            onPress={takePhoto}
            disabled={isSharing || isSaving}
          >
            <Text style={photoBtnText}>📷 Aparat</Text>
          </Pressable>
          <Pressable
            style={({ pressed }) => [photoBtn, pressed && { opacity: 0.7 }]}
            onPress={pickFromGallery}
            disabled={isSharing || isSaving}
          >
            <Text style={photoBtnText}>🖼️ Galeria</Text>
          </Pressable>
        </View>

        {/* PRIMARY share */}
        <Pressable
          style={[primaryBtn, (isSharing || isSaving) && { opacity: 0.6 }]}
          onPress={shareCard}
          disabled={isSharing || isSaving}
        >
          {isSharing ? (
            <>
              <ActivityIndicator color="#fff" size="small" />
              <Text style={primaryBtnText}>Przygotowuję...</Text>
            </>
          ) : (
            <>
              <Text style={primaryBtnText}>📤 Udostępnij na Stories</Text>
              <Text style={primaryBtnSubline}>Pokaż znajomym co zrobiłeś</Text>
            </>
          )}
        </Pressable>

        {/* SECONDARY: save + close */}
        <View style={secondaryRow}>
          <Pressable
            style={[secondaryBtn, { backgroundColor: theme.colors.surface }]}
            onPress={saveCard}
            disabled={isSharing || isSaving}
          >
            {isSaving ? (
              <ActivityIndicator color={theme.colors.textSecondary} size="small" />
            ) : (
              <Text style={secondaryBtnText}>💾 Zapisz</Text>
            )}
          </Pressable>
          <Pressable
            style={secondaryBtn}
            onPress={handleClose}
            disabled={isSharing}
          >
            <Text style={secondaryBtnText}>✕ Zamknij</Text>
          </Pressable>
        </View>
      </View>
    </Modal>
  );
}

const overlay: object = {
  flex: 1,
  backgroundColor: '#0D0D0D',
  paddingHorizontal: 20,
  gap: 14,
};

const headerRow: object = {
  flexDirection: 'row',
  alignItems: 'center',
  justifyContent: 'space-between',
};

const headerTitle: object = {
  fontSize: 18,
  fontWeight: '700',
  color: theme.colors.textPrimary,
};

const closeX: object = {
  fontSize: 18,
  color: theme.colors.textSecondary,
};

const cardWrapper: object = {
  flex: 1,
  alignItems: 'center',
  justifyContent: 'center',
};

const photoRow: object = {
  flexDirection: 'row',
  gap: 10,
  width: '100%',
};

const photoBtn: object = {
  flex: 1,
  borderWidth: 1,
  borderColor: theme.colors.border,
  borderRadius: 10,
  paddingVertical: 10,
  alignItems: 'center',
  backgroundColor: theme.colors.surface,
};

const photoBtnText: object = {
  fontSize: 13,
  color: theme.colors.textSecondary,
  fontWeight: '500',
};

const primaryBtn: object = {
  width: '100%',
  height: 56,
  backgroundColor: theme.colors.primary,
  borderRadius: 14,
  alignItems: 'center',
  justifyContent: 'center',
  gap: 3,
};

const primaryBtnText: object = {
  fontSize: 16,
  fontWeight: '700',
  color: '#F5F5F5',
};

const primaryBtnSubline: object = {
  fontSize: 12,
  color: 'rgba(255,255,255,0.7)',
};

const secondaryRow: object = {
  flexDirection: 'row',
  gap: 10,
  width: '100%',
};

const secondaryBtn: object = {
  flex: 1,
  height: 44,
  borderRadius: 10,
  borderWidth: 1,
  borderColor: theme.colors.border,
  alignItems: 'center',
  justifyContent: 'center',
};

const secondaryBtnText: object = {
  fontSize: 14,
  color: theme.colors.textSecondary,
  fontWeight: '500',
};
