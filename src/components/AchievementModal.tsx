import { useEffect, useRef } from 'react';
import { Animated, Modal, Pressable, ScrollView, Text, View } from 'react-native';
import type { Achievement } from '@/src/types';
import { theme } from '@/src/theme';

interface AchievementModalProps {
  visible: boolean;
  achievements: Achievement[];
  onClose: () => void;
}

export function AchievementModal({ visible, achievements, onClose }: AchievementModalProps) {
  const bounceAnim = useRef(new Animated.Value(0.6)).current;

  useEffect(() => {
    if (visible) {
      bounceAnim.setValue(0.6);
      Animated.spring(bounceAnim, { toValue: 1, friction: 4, tension: 100, useNativeDriver: true }).start();
    }
  }, [visible, bounceAnim]);

  if (achievements.length === 0) return null;

  return (
    <Modal visible={visible} transparent animationType="slide" statusBarTranslucent onRequestClose={onClose}>
      <View style={overlay}>
        <View style={card}>
          <Animated.Text style={[trophyEmoji, { transform: [{ scale: bounceAnim }] }]}>
            {achievements[0].emoji}
          </Animated.Text>
          <Text style={title}>Nowa odznaka! 🎉</Text>

          <ScrollView style={{ width: '100%' }} showsVerticalScrollIndicator={false}>
            {achievements.map((a) => (
              <View key={a.id} style={badgeRow}>
                <Text style={badgeEmoji}>{a.emoji}</Text>
                <View style={{ flex: 1 }}>
                  <Text style={badgeTitle}>{a.title}</Text>
                  <Text style={badgeDesc}>{a.description}</Text>
                </View>
                <Text style={badgePts}>+{a.pointsAwarded} pkt</Text>
              </View>
            ))}
          </ScrollView>

          <Pressable style={({ pressed }) => [closeBtn, pressed && { opacity: 0.8 }]} onPress={onClose}>
            <Text style={closeBtnText}>Super! 🙌</Text>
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

const card: object = {
  backgroundColor: theme.colors.surfaceElevated,
  borderRadius: 24,
  borderWidth: 0.5,
  borderColor: '#2A2A3E',
  padding: 28,
  alignItems: 'center',
  gap: 12,
  width: '100%',
  maxHeight: '80%',
};

const trophyEmoji: object = { fontSize: 64 };

const title: object = {
  fontSize: 22,
  fontWeight: '800',
  color: theme.colors.textPrimary,
};

const badgeRow: object = {
  flexDirection: 'row',
  alignItems: 'center',
  gap: 12,
  backgroundColor: 'rgba(127,119,221,0.08)',
  borderRadius: 12,
  padding: 12,
  marginBottom: 8,
};

const badgeEmoji: object = { fontSize: 32 };

const badgeTitle: object = {
  fontSize: 15,
  fontWeight: '700',
  color: theme.colors.textPrimary,
};

const badgeDesc: object = {
  fontSize: 12,
  color: theme.colors.textSecondary,
  marginTop: 2,
};

const badgePts: object = {
  fontSize: 15,
  fontWeight: '700',
  color: '#EF9F27',
};

const closeBtn: object = {
  width: '100%',
  backgroundColor: theme.colors.primary,
  borderRadius: 14,
  paddingVertical: 15,
  alignItems: 'center',
  marginTop: 4,
};

const closeBtnText: object = {
  fontSize: 15,
  fontWeight: '700',
  color: '#fff',
};
