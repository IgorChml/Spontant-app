import { Modal, Pressable, Share, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { formatDuration } from '@/src/data/activities';
import { useProfileStore } from '@/src/store/profile-store';
import type { Activity } from '@/src/types';
import { theme } from '@/src/theme';

interface ChallengeModalProps {
  visible: boolean;
  activity: Activity;
  onClose: () => void;
  onChallengeSent?: () => void;
}

export function ChallengeModal({ visible, activity, onClose, onChallengeSent }: ChallengeModalProps) {
  const insets = useSafeAreaInsets();
  const challengerName = useProfileStore((s) => s.name) || 'Znajomy';

  const handleShare = async () => {
    const expiresAt = Date.now() + 48 * 60 * 60 * 1000;
    const link =
      `antynuda://challenge?activityId=${activity.id}` +
      `&challengerName=${encodeURIComponent(challengerName)}` +
      `&expires=${expiresAt}`;
    const message =
      `Hej! Mam dla Ciebie wyzwanie w Spontan 🎯\n\n` +
      `${activity.emoji} ${activity.name}\n` +
      `Czy dasz radę w ${formatDuration(activity.durationMin)}?\n\n` +
      link;

    try {
      const result = await Share.share({ message, title: 'Wyzwanie Spontan' });
      if (result.action === Share.sharedAction) {
        onChallengeSent?.();
      }
    } catch {
      // user cancelled
    }
    onClose();
  };

  return (
    <Modal
      visible={visible}
      animationType="slide"
      transparent={false}
      statusBarTranslucent
      onRequestClose={onClose}
    >
      <View style={[container, { paddingTop: insets.top + 16, paddingBottom: insets.bottom + 20 }]}>
        {/* Header */}
        <View style={headerRow}>
          <Text style={headerTitle}>🎯 Wyzwij znajomego</Text>
          <Pressable onPress={onClose} hitSlop={12}>
            <Text style={closeBtn}>✕</Text>
          </Pressable>
        </View>

        {/* Challenge card */}
        <View style={challengeCard}>
          <Text style={cardEmoji}>{activity.emoji}</Text>
          <Text style={cardName}>{activity.name}</Text>
          <Text style={cardTime}>{formatDuration(activity.durationMin)}</Text>
          <Text style={cardSubline}>Czy dasz radę?</Text>
        </View>

        <View style={{ flex: 1 }} />

        {/* Share button */}
        <Pressable
          style={({ pressed }) => [shareButton, pressed && { opacity: 0.8 }]}
          onPress={handleShare}
        >
          <Text style={shareButtonText}>Wyślij wyzwanie 🚀</Text>
        </Pressable>

        <Text style={expiryNote}>Wyzwanie wygasa po 48 godzinach</Text>
      </View>
    </Modal>
  );
}

const container: object = {
  flex: 1,
  backgroundColor: theme.colors.background,
  paddingHorizontal: theme.spacing.lg,
};

const headerRow: object = {
  flexDirection: 'row',
  alignItems: 'center',
  justifyContent: 'space-between',
  marginBottom: 32,
};

const headerTitle: object = {
  fontSize: 24,
  fontWeight: '700',
  color: theme.colors.textPrimary,
};

const closeBtn: object = {
  fontSize: 20,
  color: theme.colors.textSecondary,
};

const challengeCard: object = {
  backgroundColor: theme.colors.surfaceElevated,
  borderRadius: 12,
  borderWidth: 0.5,
  borderColor: theme.colors.border,
  padding: theme.spacing.lg,
  alignItems: 'center',
  gap: 8,
};

const cardEmoji: object = { fontSize: 64 };

const cardName: object = {
  fontSize: 18,
  fontWeight: '700',
  color: theme.colors.textPrimary,
  textAlign: 'center',
};

const cardTime: object = {
  fontSize: 15,
  color: theme.colors.primary,
  fontWeight: '600',
};

const cardSubline: object = {
  fontSize: 14,
  color: theme.colors.textSecondary,
};

const shareButton: object = {
  backgroundColor: theme.colors.primary,
  borderRadius: 12,
  height: 52,
  alignItems: 'center',
  justifyContent: 'center',
  width: '100%',
};

const shareButtonText: object = {
  fontSize: 17,
  fontWeight: '700',
  color: '#fff',
};

const expiryNote: object = {
  fontSize: 12,
  color: theme.colors.textTertiary,
  textAlign: 'center',
  marginTop: 10,
};
