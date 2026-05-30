import { useEffect, useRef } from 'react';
import { Animated, Modal, Pressable, Share, Text, View } from 'react-native';
import {
  LINE_INDICES,
  LINE_LABELS,
  type BingoCard,
} from '@/src/store/bingo-store';
import { theme } from '@/src/theme';

function getLineDescription(lineId: string, card: BingoCard): string {
  const indices = LINE_INDICES[lineId] ?? [];
  const labels = indices.map((i) => card.cells[i]?.label ?? '').join(', ');
  return `${LINE_LABELS[lineId] ?? lineId}: ${labels}`;
}

interface BingoCompletionModalProps {
  visible: boolean;
  card: BingoCard;
  newLines: string[];
  onClose: () => void;
  pointsAwarded?: number;
  isFullCard?: boolean;
}

export function BingoCompletionModal({
  visible,
  card,
  newLines,
  onClose,
  pointsAwarded = 0,
  isFullCard = false,
}: BingoCompletionModalProps) {
  const bounceAnim = useRef(new Animated.Value(0.6)).current;

  useEffect(() => {
    if (visible) {
      bounceAnim.setValue(0.6);
      Animated.spring(bounceAnim, {
        toValue: 1,
        friction: 4,
        tension: 100,
        useNativeDriver: true,
      }).start();
    }
  }, [visible, bounceAnim]);

  const handleShare = async () => {
    const lineDescriptions = newLines
      .map((id) => getLineDescription(id, card))
      .join(' · ');
    try {
      await Share.share({
        message: `Właśnie zdobyłem odznakę Bingo w Spontan! 🏆 ${lineDescriptions}`,
        title: 'Spontan Bingo',
      });
    } catch {
      // user cancelled share
    }
    onClose();
  };

  const lineDesc = newLines.length > 0
    ? newLines.map((id) => getLineDescription(id, card)).join('\n')
    : '';

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      statusBarTranslucent
      onRequestClose={onClose}
    >
      <View style={overlay}>
        <View style={card_}>
          <Animated.Text style={[trophy, { transform: [{ scale: bounceAnim }] }]}>
            🏆
          </Animated.Text>

          <Text style={title}>Bingo!</Text>
          <Text style={subtitle}>Zdobyłeś odznakę!</Text>

          {lineDesc ? (
            <View style={lineBox}>
              <Text style={lineText}>{lineDesc}</Text>
            </View>
          ) : null}

          {pointsAwarded > 0 && (
            <View style={pointsBanner}>
              <Text style={pointsLabel}>Zdobyte punkty</Text>
              <Text style={pointsValue}>+{pointsAwarded} pkt</Text>
              {isFullCard && (
                <Text style={pointsSub}>w tym +50 za pełną kartę!</Text>
              )}
            </View>
          )}

          <Pressable
            style={({ pressed }) => [shareBtn, pressed && { opacity: 0.8 }]}
            onPress={handleShare}
          >
            <Text style={shareBtnText}>Udostępnij osiągnięcie 🎉</Text>
          </Pressable>

          <Pressable onPress={onClose} style={closeBtn}>
            <Text style={closeBtnText}>Zamknij</Text>
          </Pressable>
        </View>
      </View>
    </Modal>
  );
}

const overlay: object = {
  flex: 1,
  backgroundColor: 'rgba(0,0,0,0.9)',
  alignItems: 'center',
  justifyContent: 'center',
  padding: 24,
};

const card_: object = {
  backgroundColor: theme.colors.surfaceElevated,
  borderRadius: 24,
  borderWidth: 0.5,
  borderColor: '#2A2A3E',
  padding: 28,
  alignItems: 'center',
  gap: 12,
  width: '100%',
};

const trophy: object = {
  fontSize: 64,
};

const title: object = {
  fontSize: 28,
  fontWeight: '800',
  color: theme.colors.textPrimary,
};

const subtitle: object = {
  fontSize: 16,
  color: theme.colors.textSecondary,
  textAlign: 'center',
};

const lineBox: object = {
  backgroundColor: `${theme.colors.primary}20`,
  borderRadius: 10,
  paddingHorizontal: 16,
  paddingVertical: 10,
  width: '100%',
};

const lineText: object = {
  fontSize: 13,
  color: theme.colors.primary,
  textAlign: 'center',
  lineHeight: 20,
};

const shareBtn: object = {
  width: '100%',
  backgroundColor: theme.colors.primary,
  borderRadius: 14,
  paddingVertical: 15,
  alignItems: 'center',
  marginTop: 4,
};

const shareBtnText: object = {
  fontSize: 15,
  fontWeight: '700',
  color: '#fff',
};

const closeBtn: object = {
  paddingVertical: 8,
};

const closeBtnText: object = {
  fontSize: 14,
  color: theme.colors.textTertiary,
};

const pointsBanner: object = {
  backgroundColor: '#2D2A4E',
  borderRadius: 12,
  padding: 12,
  alignItems: 'center',
  width: '100%',
  borderWidth: 0.5,
  borderColor: theme.colors.primary,
};

const pointsLabel: object = {
  fontSize: 12,
  color: theme.colors.textSecondary,
  marginBottom: 4,
};

const pointsValue: object = {
  fontSize: 28,
  fontWeight: '700',
  color: '#EF9F27',
};

const pointsSub: object = {
  fontSize: 12,
  color: theme.colors.primary,
  marginTop: 4,
};
