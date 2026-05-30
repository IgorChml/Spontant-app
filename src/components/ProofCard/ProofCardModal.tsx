import { ActivityIndicator, Modal, Pressable, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { ProofCardView, CARD_WIDTH, CARD_HEIGHT, type ProofCardData } from './ProofCardView';
import { useProofCard } from './useProofCard';
import { theme } from '@/src/theme';

const SCALE = 0.82;

interface ProofCardModalProps extends ProofCardData {
  visible: boolean;
  onClose: () => void;
  initialPhoto?: string;
}

export function ProofCardModal({ visible, onClose, initialPhoto, ...cardData }: ProofCardModalProps) {
  const insets = useSafeAreaInsets();
  const { cardRef, userPhoto, isSharing, isSaving, takePhoto, pickFromGallery, shareCard, saveCard, reset } =
    useProofCard(initialPhoto);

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
        <View style={modalHeader}>
          <Text style={modalTitle}>Twój dowód! 🎉</Text>
          <Text style={modalSubtitle}>Udostępnij swoją aktywność</Text>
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
              <ProofCardView ref={cardRef} {...cardData} userPhoto={userPhoto} />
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

        {/* PRIMARY: share button */}
        <Pressable
          style={[primaryShareBtn, (isSharing || isSaving) && { opacity: 0.6 }]}
          onPress={shareCard}
          disabled={isSharing || isSaving}
        >
          {isSharing ? (
            <>
              <ActivityIndicator color="#fff" size="small" />
              <Text style={primaryShareText}>Przygotowuję...</Text>
            </>
          ) : (
            <>
              <Text style={primaryShareText}>📤 Udostępnij na Stories</Text>
              <Text style={primaryShareSubline}>Pokaż znajomym co zrobiłeś</Text>
            </>
          )}
        </Pressable>

        {/* SECONDARY row: save + close */}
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
  alignItems: 'center',
  paddingHorizontal: 20,
  gap: 14,
};

const modalHeader: object = {
  alignItems: 'center',
  gap: 4,
};

const modalTitle: object = {
  fontSize: 22,
  fontWeight: '700',
  color: '#ffffff',
};

const modalSubtitle: object = {
  fontSize: 13,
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

const primaryShareBtn: object = {
  width: '100%',
  height: 56,
  backgroundColor: theme.colors.primary,
  borderRadius: 14,
  alignItems: 'center',
  justifyContent: 'center',
  gap: 3,
};

const primaryShareText: object = {
  fontSize: 16,
  fontWeight: '700',
  color: '#F5F5F5',
};

const primaryShareSubline: object = {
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
