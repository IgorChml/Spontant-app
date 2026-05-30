import { Pressable, Text, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { ACTIVITIES, formatDuration, getActivityGradient } from '@/src/data/activities';
import { useChallengeStore, generateId } from '@/src/store/challenge-store';
import { theme } from '@/src/theme';

export default function ChallengeLandingScreen() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { activityId, challengerName, expires } = useLocalSearchParams<{
    activityId: string;
    challengerName: string;
    expires: string;
  }>();

  const addChallenge = useChallengeStore((s) => s.addChallenge);

  const activity = ACTIVITIES.find((a) => a.id === activityId);
  const expiresAt = Number(expires ?? '0');
  const isExpired = expiresAt < Date.now();
  const decodedName = challengerName ? decodeURIComponent(challengerName) : 'Znajomy';

  if (!activity) {
    return (
      <View style={[notFoundContainer, { paddingTop: insets.top + 20 }]}>
        <Text style={notFoundText}>Nie znaleziono wyzwania</Text>
        <Pressable onPress={() => router.back()} style={secondaryBtn}>
          <Text style={secondaryBtnText}>Wróć</Text>
        </Pressable>
      </View>
    );
  }

  const gradient = getActivityGradient(activity) as [string, string];

  const handleAccept = () => {
    addChallenge({
      id: generateId(),
      activityId: activity.id,
      challengerName: decodedName,
      accepted: true,
      expiresAt,
    });
    router.replace({
      pathname: '/activity' as never,
      params: { minutes: String(activity.durationMin), fromChallenge: 'true' },
    });
  };

  const handleDecline = () => {
    router.replace('/' as never);
  };

  return (
    <View style={{ flex: 1, backgroundColor: theme.colors.background }}>
      {/* Top gradient section */}
      <LinearGradient colors={gradient} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={[topSection, { paddingTop: insets.top + 24 }]}>
        <Text style={challengeLabel}>Masz wyzwanie!</Text>
        <Text style={bigEmoji}>{activity.emoji}</Text>
        <Text style={activityName}>{activity.name}</Text>
        <Text style={activityTime}>{formatDuration(activity.durationMin)}</Text>
        <Text style={fromLabel}>od: {decodedName}</Text>
      </LinearGradient>

      {/* Bottom section */}
      <View style={[bottomSection, { paddingBottom: insets.bottom + 24 }]}>
        <Text style={descTitle}>
          {isExpired ? '⏰ Wyzwanie wygasło' : `${decodedName} wyzwał Cię do aktywności!`}
        </Text>
        {isExpired ? (
          <Text style={descText}>
            To wyzwanie straciło ważność. Poproś znajomego o nowe!
          </Text>
        ) : (
          <Text style={descText}>
            Masz 48h, żeby je przyjąć i wykonać. Dasz radę? 💪
          </Text>
        )}

        {isExpired ? (
          <Pressable style={secondaryBtn} onPress={handleDecline}>
            <Text style={secondaryBtnText}>Wróć</Text>
          </Pressable>
        ) : (
          <>
            <Pressable
              style={({ pressed }) => [acceptBtn, pressed && { opacity: 0.8 }]}
              onPress={handleAccept}
            >
              <Text style={acceptBtnText}>Przyjmij wyzwanie! 💪</Text>
            </Pressable>
            <Pressable onPress={handleDecline} style={secondaryBtn}>
              <Text style={secondaryBtnText}>Może innym razem</Text>
            </Pressable>
          </>
        )}
      </View>
    </View>
  );
}

const topSection: object = {
  alignItems: 'center',
  paddingHorizontal: 24,
  paddingBottom: 40,
  gap: 8,
};

const challengeLabel: object = {
  fontSize: 14,
  fontWeight: '700',
  color: 'rgba(255,255,255,0.75)',
  textTransform: 'uppercase',
  letterSpacing: 1,
  marginBottom: 8,
};

const bigEmoji: object = { fontSize: 80 };

const activityName: object = {
  fontSize: 22,
  fontWeight: '800',
  color: '#ffffff',
  textAlign: 'center',
};

const activityTime: object = {
  fontSize: 15,
  color: 'rgba(255,255,255,0.8)',
  fontWeight: '500',
};

const fromLabel: object = {
  fontSize: 13,
  color: theme.colors.textSecondary,
};

const bottomSection: object = {
  flex: 1,
  backgroundColor: theme.colors.background,
  padding: 24,
  gap: 14,
};

const descTitle: object = {
  fontSize: 20,
  fontWeight: '700',
  color: theme.colors.textPrimary,
};

const descText: object = {
  fontSize: 14,
  color: theme.colors.textSecondary,
  lineHeight: 22,
};

const acceptBtn: object = {
  backgroundColor: theme.colors.accentTeal,
  borderRadius: 12,
  height: 52,
  alignItems: 'center',
  justifyContent: 'center',
};

const acceptBtnText: object = {
  fontSize: 17,
  fontWeight: '700',
  color: '#fff',
};

const secondaryBtn: object = {
  borderRadius: 12,
  height: 48,
  borderWidth: 1,
  borderColor: theme.colors.border,
  alignItems: 'center',
  justifyContent: 'center',
};

const secondaryBtnText: object = {
  fontSize: 15,
  color: theme.colors.textSecondary,
};

const notFoundContainer: object = {
  flex: 1,
  backgroundColor: theme.colors.background,
  paddingHorizontal: 24,
  gap: 16,
};

const notFoundText: object = {
  fontSize: 18,
  color: theme.colors.textPrimary,
};
