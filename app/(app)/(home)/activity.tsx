import * as Haptics from 'expo-haptics';
import * as ImagePicker from 'expo-image-picker';
import { useCallback, useEffect, useRef, useState } from 'react';
import { ActivityIndicator, Animated, Easing, Linking, Pressable, ScrollView, Text, View } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { getRandomActivity, ACTIVITIES, type Activity } from '@/src/data/activities';
import { useDailySessionStore } from '@/src/store/daily-session-store';
import { useHistoryStore } from '@/src/store/history-store';
import { useLocation } from '@/src/hooks/useLocation';
import { useWeather } from '@/src/hooks/useWeather';
import { useNearbyPlace } from '@/src/hooks/useNearbyPlace';
import { useActivityTimer } from '@/src/hooks/useActivityTimer';
import { useBingoStore } from '@/src/store/bingo-store';
import { useWalletStore } from '@/src/store/wallet-store';
import { useStreakStore } from '@/src/store/streak-store';
import { useAchievementsStore } from '@/src/store/achievements-store';
import { evaluateVerification } from '@/src/lib/verificationLogic';
import { computeAchievementStats } from '@/src/lib/achievementStats';
import { AchievementModal } from '@/src/components/AchievementModal';
import { format } from 'date-fns';
import { pl } from 'date-fns/locale';
import { verifyLocationForActivity } from '@/src/lib/gpsVerification';
import { BingoCompletionModal } from '@/src/components/BingoCompletionModal';
import type { VerificationLevel, VerificationResult } from '@/src/types';
import { theme } from '@/src/theme';

function LevelStars({ level }: { level: VerificationLevel }) {
  const stars = ['⭐', '⭐⭐', '⭐⭐⭐'][level - 1];
  const labels = ['Poziom 1', 'Poziom 2', 'Poziom 3'];
  return (
    <View style={levelBadge}>
      <Text style={levelStarsText}>{stars}</Text>
      <Text style={levelLabelText}>{labels[level - 1]}</Text>
    </View>
  );
}

export default function ActivityScreen() {
  const router = useRouter();
  const { minutes, fromChallenge, activityId } = useLocalSearchParams<{
    minutes: string;
    fromChallenge?: string;
    activityId?: string;
  }>();
  const selectedTime = parseInt(minutes ?? '30', 10);

  const addEntry = useHistoryStore((s) => s.addEntry);
  const {
    markCell, checkLines, ensureCard, card: bingoCard, newLines, dismissNewLines,
    awardLineRewards, awardFullCardReward,
  } = useBingoStore();
  const [activity] = useState<Activity>(() =>
    activityId
      ? (ACTIVITIES.find((a) => a.id === activityId) ?? getRandomActivity())
      : getRandomActivity()
  );
  const [showBingoModal, setShowBingoModal] = useState(false);
  const [lastAwardedPoints, setLastAwardedPoints] = useState(0);
  const [newAchievements, setNewAchievements] = useState<import('@/src/types').Achievement[]>([]);
  const [showPhotoSection, setShowPhotoSection] = useState(false);
  const [pendingVerification, setPendingVerification] = useState<VerificationResult | null>(null);
  const [pendingCompletionParams, setPendingCompletionParams] = useState<Record<string, string> | null>(null);
  const [proofPhoto, setProofPhoto] = useState<string | undefined>(undefined);
  const [isVerifyingGps, setIsVerifyingGps] = useState(false);
  const [currentLevel, setCurrentLevel] = useState<VerificationLevel>(1);

  const { coords } = useLocation();
  const { temp, condition, cityName } = useWeather(coords);
  const { place, loading: placeLoading, hasApiKey } = useNearbyPlace(
    activity.searchQuery,
    coords,
    activity.requiresLocation === true
  );
  const { startedAt, timerReady, progressRatio, remainingMin, clear: clearTimer } =
    useActivityTimer(activity.id, activity.durationMin);

  useEffect(() => { ensureCard(); }, [ensureCard]);

  const translateY = useRef(new Animated.Value(300)).current;
  const cardOpacity = useRef(new Animated.Value(0)).current;

  const animateCard = useCallback(() => {
    translateY.setValue(300);
    cardOpacity.setValue(0);
    Animated.parallel([
      Animated.timing(translateY, { toValue: 0, duration: 450, easing: Easing.out(Easing.exp), useNativeDriver: true }),
      Animated.timing(cardOpacity, { toValue: 1, duration: 300, useNativeDriver: true }),
    ]).start();
  }, [translateY, cardOpacity]);

  useEffect(() => { animateCard(); }, [animateCard]);

  const triggerHaptic = () => {
    if (process.env.EXPO_OS === 'ios') {
      void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    }
  };

  // ─── Helpers ─────────────────────────────────────────────────────────────────

  const buildCompletionParams = (level: VerificationLevel, photo?: string, entryId?: string): Record<string, string> => ({
    activityId: activity.id,
    activityName: activity.name,
    activityEmoji: activity.emoji,
    activityCategory: activity.category,
    activityDuration: String(activity.durationMin),
    proofPhotoUri: photo ?? '',
    cityName: cityName ?? '',
    weatherLabel: cityName ? `${condition.emoji} ${temp}°C` : '',
    selectedTime: String(selectedTime),
    verificationLevel: String(level),
    hasPhoto: photo ? 'true' : 'false',
    historyEntryId: entryId ?? '',
  });

  const navigateToCompletion = (params: Record<string, string>) => {
    router.push({ pathname: '/(app)/(home)/completion' as never, params });
  };

  // ─── Done handler ────────────────────────────────────────────────────────────

  const handleDone = async () => {
    triggerHaptic();
    setIsVerifyingGps(true);

    let verifiedGps = false;
    if (timerReady && activity.requiresLocation && activity.searchQuery) {
      verifiedGps = await verifyLocationForActivity(activity.searchQuery);
    }
    setIsVerifyingGps(false);

    const verification = evaluateVerification({
      startedAt,
      completedAt: Date.now(),
      durationMin: activity.durationMin,
      verifiedGps,
    });

    setPendingVerification(verification);
    setCurrentLevel(verification.level);
    setShowPhotoSection(true);
  };

  // ─── Finalize (called from photo section) ────────────────────────────────────

  const finalize = (level: VerificationLevel, photo?: string) => {
    addEntry(activity.name, activity.emoji, true, {
      verificationLevel: level,
      streakBonus: level,
      timerElapsed: timerReady,
      verifiedGps: pendingVerification?.signals.includes('GPS'),
      proofImageUri: photo,
      activityId: activity.id,
    });
    // Grab the ID of the entry we just added (Zustand set is sync)
    const historyEntryId = useHistoryStore.getState().entries[0]?.id ?? '';

    markCell(activity.category, activity.name);
    const completedLines = checkLines();
    void clearTimer();
    if (activityId) {
      void useDailySessionStore.getState().complete(activityId, level);
    }

    // Prompt 2: streak
    useStreakStore.getState().recordCompletion();

    // Prompt 3: base wallet points (+10 always)
    useWalletStore.getState().addPoints(10, 'activity_complete', 'Wykonanie aktywności');

    // Bingo points
    const linePoints = completedLines.length > 0 ? awardLineRewards(completedLines) : 0;
    const fullCardPoints = awardFullCardReward();
    if (linePoints > 0) {
      useWalletStore.getState().addPoints(linePoints, 'bingo_line', `Linia Bingo — ${format(new Date(), 'LLLL yyyy', { locale: pl })}`);
    }
    if (fullCardPoints > 0) {
      useWalletStore.getState().addPoints(fullCardPoints, 'bingo_full_card', `Pełna karta Bingo — ${format(new Date(), 'LLLL yyyy', { locale: pl })}`);
    }
    setLastAwardedPoints(linePoints + fullCardPoints);

    // Achievements — compute AFTER awardLineRewards/awardFullCardReward so stats are current
    const bingoState = useBingoStore.getState();
    const allBingoCards = [
      ...bingoState.archivedCards,
      ...(bingoState.card ? [bingoState.card] : []),
    ];
    const totalBingoLines = allBingoCards.reduce((s, c) => s + c.completedLines.length, 0);
    const totalFullCards = allBingoCards.filter((c) => c.badgeEarned).length;
    const stats = computeAchievementStats(
      useHistoryStore.getState().entries,
      useStreakStore.getState().currentStreak,
      totalBingoLines,
      totalFullCards,
    );
    const earned = useAchievementsStore.getState().checkAndAward(stats);
    if (earned.length > 0) setNewAchievements(earned);

    const params = buildCompletionParams(level, photo, historyEntryId);
    setPendingCompletionParams(params);

    if (completedLines.length > 0) {
      setShowBingoModal(true);
    } else {
      navigateToCompletion(params);
    }
  };

  const handlePhotoSelected = async (source: 'camera' | 'gallery') => {
    const result = source === 'camera'
      ? await ImagePicker.launchCameraAsync({ mediaTypes: ['images'], allowsEditing: true, aspect: [4, 3], quality: 0.8 })
      : await ImagePicker.launchImageLibraryAsync({ mediaTypes: ['images'], allowsEditing: true, aspect: [4, 3], quality: 0.8 });

    if (!result.canceled) {
      const uri = result.assets[0].uri;
      setProofPhoto(uri);
      setShowPhotoSection(false);
      finalize(3, uri);
    }
  };

  const handleSkipPhoto = () => {
    setShowPhotoSection(false);
    finalize(pendingVerification?.level ?? currentLevel, undefined);
  };

  const handleBingoClose = () => {
    dismissNewLines();
    setShowBingoModal(false);
    if (pendingCompletionParams) {
      navigateToCompletion(pendingCompletionParams);
    } else {
      router.replace('/' as never);
    }
  };

  const openGoogleMaps = () => {
    void Linking.openURL(`https://maps.google.com/?q=${encodeURIComponent(activity.searchQuery ?? activity.name)}`);
  };

  const showTimer = activity.durationMin > 15;

  return (
    <>
      <ScrollView contentInsetAdjustmentBehavior="automatic" contentContainerStyle={container}>
        {/* Activity card */}
        <Animated.View style={[card, { transform: [{ translateY }], opacity: cardOpacity }]}>
          <Text style={emojiStyle}>{activity.emoji}</Text>
          <Text style={nameStyle}>{activity.name}</Text>
          <LevelStars level={currentLevel} />
          {fromChallenge === 'true' && (
            <View style={challengeFromBadge}>
              <Text style={challengeFromBadgeText}>🎯 Z wyzwania</Text>
            </View>
          )}

          {activity.requiresLocation && (
            <View style={placeSection}>
              {placeLoading && <Text style={placeHint}>📍 Szukam w okolicy…</Text>}
              {!placeLoading && place && (
                <View style={placeCard}>
                  <Text style={placeName}>📍 {place.name}</Text>
                  <Text style={placeAddress}>{place.address}</Text>
                </View>
              )}
              {!placeLoading && !place && !hasApiKey && (
                <Pressable style={mapsButton} onPress={openGoogleMaps}>
                  <Text style={mapsButtonText}>🗺️ Szukaj w okolicy</Text>
                </Pressable>
              )}
            </View>
          )}
        </Animated.View>

        {/* Timer progress bar */}
        {showTimer && (
          <View style={timerSection}>
            <View style={timerTrack}>
              <View style={[
                timerFill,
                {
                  width: `${progressRatio * 100}%` as unknown as number,
                  backgroundColor: timerReady ? '#1D9E75' : theme.colors.primary,
                },
              ]} />
            </View>
            <Text style={timerLabel}>
              {timerReady
                ? '✓ Czas minął — możesz potwierdzić!'
                : `Jeszcze ~${remainingMin} min`}
            </Text>
          </View>
        )}

        {/* Photo section — upgrade to level 3 */}
        {showPhotoSection && (
          <View style={photoSection}>
            <Text style={photoSectionTitle}>
              📸 Dodaj zdjęcie po poziom 3 (opcjonalne)
            </Text>
            <View style={photoButtonsRow}>
              <Pressable
                style={({ pressed }) => [photoBtn, pressed && { opacity: 0.7 }]}
                onPress={() => handlePhotoSelected('camera')}
              >
                <Text style={photoBtnText}>📷 Aparat</Text>
              </Pressable>
              <Pressable
                style={({ pressed }) => [photoBtn, pressed && { opacity: 0.7 }]}
                onPress={() => handlePhotoSelected('gallery')}
              >
                <Text style={photoBtnText}>🖼 Galeria</Text>
              </Pressable>
            </View>
            <Pressable onPress={handleSkipPhoto} style={skipPhotoBtn}>
              <Text style={skipPhotoBtnText}>Pomiń →</Text>
            </Pressable>
          </View>
        )}

        {/* Action buttons */}
        {!showPhotoSection && (
          <View style={buttonsContainer}>
            <Pressable
              style={[buttonBase, doneButtonStyle(timerReady)]}
              onPress={handleDone}
              disabled={isVerifyingGps}
            >
              {isVerifyingGps ? (
                <ActivityIndicator color="#fff" />
              ) : (
                <Text style={doneText}>
                  {timerReady
                    ? '✓ Zrobiłem to! (poziom 2)'
                    : '✓ Zrobiłem to! (poziom 1)'}
                </Text>
              )}
            </Pressable>
          </View>
        )}
      </ScrollView>

      {bingoCard && (
        <BingoCompletionModal
          visible={showBingoModal}
          card={bingoCard}
          newLines={newLines}
          onClose={handleBingoClose}
          pointsAwarded={lastAwardedPoints}
          isFullCard={bingoCard.cells.every((c) => c.completed)}
        />
      )}

      <AchievementModal
        visible={newAchievements.length > 0}
        achievements={newAchievements}
        onClose={() => {
          setNewAchievements([]);
          useAchievementsStore.getState().dismissCelebration();
        }}
      />
    </>
  );
}

function doneButtonStyle(timerReady: boolean): object {
  return { backgroundColor: timerReady ? '#1D9E75' : '#555555' };
}

// ─── Styles ─────────────────────────────────────────────────────────────────

const container: object = {
  flexGrow: 1,
  alignItems: 'center',
  justifyContent: 'center',
  padding: theme.spacing.lg,
  gap: theme.spacing.md,
};

const card: object = {
  backgroundColor: theme.card.background,
  borderWidth: 1,
  borderColor: theme.card.border,
  borderRadius: theme.card.borderRadius,
  borderCurve: theme.card.borderCurve,
  padding: theme.spacing.lg,
  alignItems: 'center',
  gap: theme.spacing.sm,
  width: '100%',
};

const emojiStyle: object = { fontSize: 64 };

const nameStyle: object = {
  fontSize: 22,
  fontWeight: '700',
  color: theme.colors.textPrimary,
  textAlign: 'center',
};

const levelBadge: object = {
  flexDirection: 'row',
  alignItems: 'center',
  gap: 6,
  backgroundColor: 'rgba(127,119,221,0.15)',
  borderRadius: 12,
  paddingHorizontal: 12,
  paddingVertical: 4,
};

const levelStarsText: object = { fontSize: 13 };

const levelLabelText: object = {
  fontSize: 11,
  fontWeight: '600',
  color: theme.colors.primary,
};

const challengeFromBadge: object = {
  backgroundColor: '#EEEDFE',
  borderRadius: 20,
  paddingHorizontal: 12,
  paddingVertical: 4,
};

const challengeFromBadgeText: object = {
  fontSize: 12,
  fontWeight: '600',
  color: '#534AB7',
};

const placeSection: object = {
  width: '100%',
  paddingTop: theme.spacing.sm,
  borderTopWidth: 0.5,
  borderTopColor: theme.card.border,
  alignItems: 'center',
  gap: theme.spacing.xs,
};

const placeHint: object = { fontSize: 13, color: theme.colors.textSecondary };
const placeCard: object = { alignItems: 'center', gap: 3 };

const placeName: object = {
  fontSize: 14,
  fontWeight: '600',
  color: theme.colors.textPrimary,
  textAlign: 'center',
};

const placeAddress: object = {
  fontSize: 12,
  color: theme.colors.textSecondary,
  textAlign: 'center',
};

const mapsButton: object = {
  backgroundColor: 'rgba(127,119,221,0.15)',
  borderWidth: 1,
  borderColor: theme.colors.primary,
  borderRadius: 10,
  borderCurve: 'continuous' as const,
  paddingHorizontal: 16,
  paddingVertical: 8,
};

const mapsButtonText: object = {
  fontSize: 14,
  fontWeight: '600',
  color: theme.colors.primary,
};

const timerSection: object = { width: '100%', gap: 6 };

const timerTrack: object = {
  height: 6,
  backgroundColor: '#2A2A3E',
  borderRadius: 3,
  overflow: 'hidden',
};

const timerFill: object = { height: 6, borderRadius: 3 };

const timerLabel: object = {
  fontSize: 12,
  color: theme.colors.textSecondary,
  textAlign: 'center',
};

const photoSection: object = {
  width: '100%',
  backgroundColor: theme.colors.surfaceElevated,
  borderRadius: 14,
  borderWidth: 0.5,
  borderColor: theme.colors.primary,
  padding: theme.spacing.md,
  gap: theme.spacing.sm,
  alignItems: 'center',
};

const photoSectionTitle: object = {
  fontSize: 13,
  fontWeight: '600',
  color: theme.colors.textPrimary,
  textAlign: 'center',
};

const photoButtonsRow: object = { flexDirection: 'row', gap: 10, width: '100%' };

const photoBtn: object = {
  flex: 1,
  borderWidth: 1,
  borderColor: theme.colors.primary,
  borderRadius: 10,
  paddingVertical: 10,
  alignItems: 'center',
};

const photoBtnText: object = {
  fontSize: 13,
  fontWeight: '600',
  color: theme.colors.primary,
};

const skipPhotoBtn: object = { paddingVertical: 4 };

const skipPhotoBtnText: object = {
  fontSize: 13,
  color: theme.colors.textTertiary,
};

const buttonsContainer: object = { width: '100%', gap: theme.spacing.sm };

const buttonBase: object = {
  borderRadius: 16,
  borderCurve: 'continuous' as const,
  paddingVertical: 14,
  alignItems: 'center',
};

const doneText: object = {
  fontSize: 16,
  fontWeight: '700',
  color: '#fff',
};

