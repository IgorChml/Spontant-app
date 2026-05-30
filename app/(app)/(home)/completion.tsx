import * as Clipboard from 'expo-clipboard';
import * as MediaLibrary from 'expo-media-library';
import * as Sharing from 'expo-sharing';
import { useEffect, useRef, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Modal,
  Pressable,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { captureRef } from 'react-native-view-shot';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { ACTIVITIES, formatDuration } from '@/src/data/activities';
import { ChallengeModal } from '@/src/components/ChallengeModal';
import { ProofCardView, CARD_WIDTH, CARD_HEIGHT } from '@/src/components/ProofCard/ProofCardView';
import { useWalletStore } from '@/src/store/wallet-store';
import { useHistoryStore } from '@/src/store/history-store';
import type { Activity, ActivityCategory } from '@/src/types';
import { theme } from '@/src/theme';

const SCALE = 0.68;
const CARD_VISUAL_H = CARD_HEIGHT * SCALE;
// After scale(SCALE), card center shifts — translateY corrects to top-align
const TRANSLATE_Y_FIX = -((CARD_HEIGHT - CARD_VISUAL_H) / 2);

const SHARE_CAPTION =
  'Właśnie skończyłem aktywność w Spontan! 🎲 Wylosuj swój następny krok';

export default function CompletionScreen() {
  const router = useRouter();
  const params = useLocalSearchParams<{
    activityId: string;
    activityName: string;
    activityEmoji: string;
    activityCategory: string;
    activityDuration: string;
    proofPhotoUri?: string;
    cityName?: string;
    weatherLabel?: string;
    selectedTime?: string;
    verificationLevel?: string;
    hasPhoto?: string;
    historyEntryId?: string;
  }>();

  const cardRef = useRef<View>(null);
  const fullscreenCardRef = useRef<View>(null);
  const [cardFullscreen, setCardFullscreen] = useState(false);
  const [showChallenge, setShowChallenge] = useState(false);
  const [isSharing, setIsSharing] = useState(false);
  const [sharedReward, setSharedReward] = useState(false);
  const [challengeReward, setChallengeReward] = useState(false);

  const hasPhoto = params.hasPhoto ?? 'false';
  const historyEntryId = params.historyEntryId ?? '';

  // Award +5 for photo on mount
  useEffect(() => {
    if (hasPhoto === 'true') {
      useWalletStore.getState().addPoints(5, 'activity_photo', 'Zdjęcie do aktywności');
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const activity: Activity =
    ACTIVITIES.find((a) => a.id === params.activityId) ?? {
      id: params.activityId ?? 'unknown',
      name: params.activityName ?? '',
      emoji: params.activityEmoji ?? '🎲',
      category: (params.activityCategory ?? 'outdoor_active') as ActivityCategory,
      durationMin: Number(params.activityDuration ?? '30'),
      officeWorkerFriendly: false,
      indoorOnly: false,
    };

  const proofPhotoUri = params.proofPhotoUri || undefined;
  const formattedTime = params.selectedTime
    ? formatDuration(Number(params.selectedTime))
    : undefined;

  const handleShare = async () => {
    if (!cardRef.current) return;
    setIsSharing(true);
    try {
      const uri = await captureRef(cardRef, {
        format: 'png',
        quality: 1,
        result: 'tmpfile',
      });
      const { status } = await MediaLibrary.requestPermissionsAsync();
      if (status === 'granted') {
        await MediaLibrary.saveToLibraryAsync(uri);
      }
      await Clipboard.setStringAsync(SHARE_CAPTION);
      if (!sharedReward) {
        useWalletStore.getState().addPoints(5, 'activity_share', 'Udostępnienie na Stories');
        setSharedReward(true);
      }
      Alert.alert(
        '📋 Podpis skopiowany!',
        'Tekst podpisu jest w schowku — wklej go po udostępnieniu zdjęcia.',
        [
          {
            text: 'Udostępnij zdjęcie →',
            onPress: () =>
              Sharing.shareAsync(uri, {
                mimeType: 'image/png',
                dialogTitle: 'Udostępnij swoją aktywność',
              }),
          },
          { text: 'Anuluj', style: 'cancel' },
        ]
      );
    } catch {
      Alert.alert('Błąd', 'Udostępnianie wymaga pełnej wersji aplikacji.');
    } finally {
      setIsSharing(false);
    }
  };

  const handleSave = async () => {
    if (!cardRef.current) return;
    try {
      const uri = await captureRef(cardRef, {
        format: 'png',
        quality: 1,
        result: 'tmpfile',
      });
      const { status } = await MediaLibrary.requestPermissionsAsync();
      if (status === 'granted') {
        await MediaLibrary.saveToLibraryAsync(uri);
        Alert.alert('✅ Zapisano!', 'Karta została zapisana do galerii.');
      } else {
        Alert.alert('Brak dostępu', 'Zezwól na dostęp do galerii w ustawieniach.');
      }
    } catch {
      Alert.alert('Błąd', 'Nie udało się zapisać karty.');
    }
  };

  const handleClose = () => {
    if (historyEntryId) {
      const totalPoints = 10
        + (hasPhoto === 'true' ? 5 : 0)
        + (sharedReward ? 5 : 0)
        + (challengeReward ? 10 : 0);
      useHistoryStore.getState().updateEntry(historyEntryId, { pointsEarned: totalPoints });
    }
    router.replace('/' as never);
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Header */}
        <Text style={styles.title}>Twój dowód! 🎉</Text>
        <Text style={styles.subtitle}>Udostępnij swoją aktywność</Text>

        {/* Card — scaled, tappable */}
        <TouchableOpacity
          onPress={() => setCardFullscreen(true)}
          activeOpacity={0.92}
          style={styles.cardWrapper}
        >
          <View
            style={{
              width: CARD_WIDTH,
              height: CARD_HEIGHT,
              transform: [{ scale: SCALE }, { translateY: TRANSLATE_Y_FIX }],
            }}
          >
            <ProofCardView
              ref={cardRef}
              activity={activity}
              userPhoto={proofPhotoUri}
              cityName={params.cityName || undefined}
              weatherLabel={params.weatherLabel || undefined}
              formattedTime={formattedTime}
            />
          </View>
        </TouchableOpacity>

        <Text style={styles.tapHint}>Dotknij kartę, aby powiększyć</Text>

        {/* Points banner */}
        <View style={styles.pointsBanner}>
          <Text style={styles.pointsBase}>+10 pkt za aktywność</Text>
          {hasPhoto === 'true' && <Text style={styles.pointsBonus}>+5 za zdjęcie</Text>}
          {sharedReward && <Text style={styles.pointsBonus}>+5 za Stories</Text>}
          {challengeReward && <Text style={styles.pointsBonus}>+10 za wyzwanie</Text>}
        </View>

        {/* PRIMARY: share */}
        <TouchableOpacity
          style={[styles.primaryBtn, isSharing && { opacity: 0.6 }]}
          onPress={handleShare}
          disabled={isSharing}
          activeOpacity={0.85}
        >
          {isSharing ? (
            <ActivityIndicator color="#F5F5F5" />
          ) : (
            <>
              <Text style={styles.primaryBtnIcon}>📤</Text>
              <View>
                <Text style={styles.primaryBtnText}>Udostępnij na Stories</Text>
                <Text style={styles.primaryBtnSub}>Pokaż znajomym co zrobiłeś</Text>
              </View>
            </>
          )}
        </TouchableOpacity>

        {/* SECONDARY row */}
        <View style={styles.secondaryRow}>
          <TouchableOpacity
            style={styles.secondaryBtn}
            onPress={() => setShowChallenge(true)}
          >
            <Text style={styles.secondaryBtnText}>🎯 Zaproś do wyzwania</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.secondaryBtn} onPress={handleSave}>
            <Text style={styles.secondaryBtnText}>💾 Zapisz</Text>
          </TouchableOpacity>
        </View>

        {/* TERTIARY */}
        <TouchableOpacity onPress={handleClose} style={styles.closeLink}>
          <Text style={styles.closeLinkText}>Zamknij</Text>
        </TouchableOpacity>
      </ScrollView>

      {/* Fullscreen card preview */}
      {cardFullscreen && (
        <Modal
          visible
          animationType="fade"
          onRequestClose={() => setCardFullscreen(false)}
          statusBarTranslucent
        >
          <View style={styles.fullscreenBg}>
            <ProofCardView
              ref={fullscreenCardRef}
              activity={activity}
              userPhoto={proofPhotoUri}
              cityName={params.cityName || undefined}
              weatherLabel={params.weatherLabel || undefined}
              formattedTime={formattedTime}
            />
            <TouchableOpacity
              onPress={() => setCardFullscreen(false)}
              style={styles.fullscreenClose}
            >
              <Text style={styles.fullscreenCloseText}>✕ Zamknij podgląd</Text>
            </TouchableOpacity>
          </View>
        </Modal>
      )}

      {/* Challenge Modal */}
      <ChallengeModal
        visible={showChallenge}
        activity={activity}
        onClose={() => setShowChallenge(false)}
        onChallengeSent={() => {
          if (!challengeReward) {
            useWalletStore.getState().addPoints(10, 'activity_challenge', 'Zaproszenie do wyzwania');
            setChallengeReward(true);
          }
        }}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#111111',
  },
  scrollContent: {
    paddingHorizontal: 16,
    paddingTop: 12,
    paddingBottom: 32,
  },
  title: {
    fontSize: 24,
    fontWeight: '700',
    color: '#F5F5F5',
    textAlign: 'center',
    marginBottom: 4,
  },
  subtitle: {
    fontSize: 14,
    color: '#AAAAAA',
    textAlign: 'center',
    marginBottom: 20,
  },
  cardWrapper: {
    height: CARD_VISUAL_H,
    alignItems: 'center',
    overflow: 'hidden',
    marginBottom: 6,
  },
  tapHint: {
    fontSize: 12,
    color: '#666666',
    textAlign: 'center',
    marginBottom: 20,
  },
  primaryBtn: {
    backgroundColor: theme.colors.primary,
    borderRadius: 14,
    height: 56,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 12,
    marginBottom: 12,
  },
  primaryBtnIcon: { fontSize: 22 },
  primaryBtnText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#F5F5F5',
  },
  primaryBtnSub: {
    fontSize: 12,
    color: 'rgba(255,255,255,0.7)',
  },
  secondaryRow: {
    flexDirection: 'row',
    gap: 10,
    marginBottom: 16,
  },
  secondaryBtn: {
    flex: 1,
    height: 48,
    borderRadius: 12,
    borderWidth: 0.5,
    borderColor: '#2A2A2E',
    backgroundColor: '#1C1C1C',
    alignItems: 'center',
    justifyContent: 'center',
  },
  secondaryBtnText: {
    fontSize: 14,
    color: '#AAAAAA',
  },
  closeLink: {
    alignItems: 'center',
    paddingVertical: 8,
  },
  closeLinkText: {
    fontSize: 14,
    color: '#666666',
  },
  pointsBanner: {
    backgroundColor: '#1A1A2E',
    borderRadius: 10,
    padding: 10,
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    justifyContent: 'center',
    marginBottom: 12,
    borderWidth: 0.5,
    borderColor: '#2A2A2E',
  },
  pointsBase: { fontSize: 13, color: '#EF9F27', fontWeight: '500' },
  pointsBonus: { fontSize: 13, color: '#1D9E75', fontWeight: '500' },
  fullscreenBg: {
    flex: 1,
    backgroundColor: '#000000',
    justifyContent: 'center',
    alignItems: 'center',
  },
  fullscreenClose: {
    marginTop: 20,
    padding: 12,
  },
  fullscreenCloseText: {
    color: '#F5F5F5',
    fontSize: 16,
  },
});
