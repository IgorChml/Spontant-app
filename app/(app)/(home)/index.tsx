import * as Haptics from 'expo-haptics';
import { useCallback, useEffect, useRef, useState } from 'react';
import { Animated, Easing, Pressable, ScrollView, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { WeatherBadge } from '@/src/components/WeatherBadge';
import { TimeSlider } from '@/src/components/TimeSlider';
import { NearbyMap } from '@/src/components/NearbyMap';
import { useLocation } from '@/src/hooks/useLocation';
import { useActivityEngine } from '@/src/hooks/useActivityEngine';
import { useDailySession } from '@/src/hooks/useDailySession';
import { useHistoryStore } from '@/src/store/history-store';
import { ACTIVITIES } from '@/src/data/activities';
import { theme } from '@/src/theme';

export default function HomeScreen() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { coords, permissionDenied } = useLocation();
  const { mapMarkers, loading: engineLoading, rollActivity } = useActivityEngine(coords);
  const [selectedTime, setSelectedTime] = useState(30);
  const [lastPress, setLastPress] = useState(0);

  const lastEntry = useHistoryStore((s) => s.entries[0] ?? null);

  const {
    session,
    currentActivity,
    rollFirst,
    handleReroll,
    handleGoBack,
    canReroll,
    canGoBack,
    rerollsLeft,
  } = useDailySession(rollActivity, selectedTime);

  const status = session?.status ?? 'idle';
  const isCompleted = status === 'completed';

  const completedId = session?.completedActivityId;
  const completedActivity = completedId ? ACTIVITIES.find((a) => a.id === completedId) : null;

  // Pulse animation — idle only
  const scale = useRef(new Animated.Value(1)).current;
  const pulseRef = useRef<Animated.CompositeAnimation | null>(null);

  const stopPulse = useCallback(() => {
    pulseRef.current?.stop();
    pulseRef.current = null;
    Animated.timing(scale, { toValue: 1, duration: 200, useNativeDriver: true }).start();
  }, [scale]);

  const startPulse = useCallback(() => {
    pulseRef.current = Animated.loop(
      Animated.sequence([
        Animated.timing(scale, { toValue: 1.06, duration: 300, easing: Easing.inOut(Easing.ease), useNativeDriver: true }),
        Animated.timing(scale, { toValue: 1.0, duration: 300, easing: Easing.inOut(Easing.ease), useNativeDriver: true }),
        Animated.delay(2400),
      ])
    );
    pulseRef.current.start();
  }, [scale]);

  useEffect(() => {
    if (isCompleted || status === 'active') return;
    const timer = setTimeout(startPulse, 5000);
    return () => { clearTimeout(timer); stopPulse(); };
  }, [isCompleted, status, lastPress, startPulse, stopPulse]);

  const triggerHaptic = () => {
    if (process.env.EXPO_OS === 'ios') {
      void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    }
  };

  const handleRoll = async () => {
    stopPulse();
    setLastPress(Date.now());
    triggerHaptic();
    await rollFirst();
  };

  const handleGoToActivity = () => {
    if (!currentActivity) return;
    triggerHaptic();
    router.push({
      pathname: '/activity' as never,
      params: { activityId: currentActivity.id, minutes: String(selectedTime) },
    });
  };

  const doReroll = async () => { triggerHaptic(); await handleReroll(); };
  const doGoBack = async () => { triggerHaptic(); await handleGoBack(); };

  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: '#111111' }}
      contentContainerStyle={{
        paddingTop: insets.top + 8,
        paddingHorizontal: 16,
        paddingBottom: insets.bottom + 16,
        gap: 16,
      }}
      showsVerticalScrollIndicator={false}
    >

      {/* Header: greeting + ikona ustawień */}
      <View style={{ flexDirection: 'row', alignItems: 'flex-start', justifyContent: 'space-between' }}>
        <View>
          <Text style={{ fontSize: 28, fontWeight: '700', color: '#F5F5F5' }}>
            Cześć! 👋
          </Text>
          <Text style={{ fontSize: 14, color: '#AAAAAA', marginTop: 2 }}>
            Co dziś odkryjemy?
          </Text>
        </View>
      </View>

      {/* WeatherBadge — osobna karta pod headerem */}
      <WeatherBadge />

      {/* Mapa — duża */}
      <NearbyMap
        userLocation={coords}
        markers={mapMarkers}
        loading={engineLoading}
        permissionDenied={permissionDenied}
        height={220}
      />

      {/* Sekcja czasu i CTA */}
      <View style={{ gap: 12 }}>

        <Text style={{
          fontSize: 11,
          fontWeight: '500',
          color: '#666666',
          letterSpacing: 0.8,
          textTransform: 'uppercase',
        }}>
          Ile masz czasu?
        </Text>

        <TimeSlider selected={selectedTime} onChange={setSelectedTime} />

        {/* Idle / skipped */}
        {(status === 'idle' || status === 'skipped') && (
          <Animated.View style={{ transform: [{ scale }] }}>
            <Pressable
              style={{ height: 56, borderRadius: 14, backgroundColor: theme.colors.primary, alignItems: 'center', justifyContent: 'center' }}
              onPress={handleRoll}
            >
              <Text style={{ fontSize: 17, fontWeight: '600', color: '#F5F5F5' }}>🎲 Losuj aktywność</Text>
            </Pressable>
          </Animated.View>
        )}

        {/* Active */}
        {status === 'active' && (
          <View style={{ gap: 8 }}>
            <Pressable
              style={{ height: 56, borderRadius: 14, backgroundColor: theme.colors.primary, alignItems: 'center', justifyContent: 'center' }}
              onPress={handleGoToActivity}
            >
              <Text style={{ fontSize: 17, fontWeight: '600', color: '#F5F5F5' }}>✓ Zaczynam!</Text>
            </Pressable>

            <View style={{ flexDirection: 'row', gap: 10 }}>
              {canGoBack && (
                <Pressable
                  style={{ flex: 1, height: 44, borderRadius: 12, backgroundColor: '#1C1C1C', borderWidth: 0.5, borderColor: '#2A2A2E', alignItems: 'center', justifyContent: 'center' }}
                  onPress={doGoBack}
                >
                  <Text style={{ fontSize: 14, color: '#AAAAAA' }}>← Poprzednia</Text>
                </Pressable>
              )}
              <Pressable
                style={{ flex: 1, height: 44, borderRadius: 12, backgroundColor: '#1C1C1C', borderWidth: 0.5, borderColor: '#2A2A2E', alignItems: 'center', justifyContent: 'center', opacity: canReroll ? 1 : 0.4 }}
                onPress={canReroll ? doReroll : undefined}
                disabled={!canReroll}
              >
                <Text style={{ fontSize: 14, color: '#AAAAAA' }}>
                  {canReroll ? '🔀 Losuj ponownie' : '🔒 Brak losowań'}
                </Text>
              </Pressable>
            </View>

            <Text style={{ fontSize: 12, color: '#555555', textAlign: 'center' }}>
              Pozostałe losowania: {rerollsLeft}
            </Text>
          </View>
        )}

        {/* Completed */}
        {isCompleted && (
          <View style={{ gap: 12 }}>
            <View style={{ height: 56, borderRadius: 14, backgroundColor: '#111111', borderWidth: 1.5, borderColor: '#1D9E75', alignItems: 'center', justifyContent: 'center' }}>
              <Text style={{ fontSize: 17, fontWeight: '600', color: '#1D9E75' }}>✓ Dzisiaj zaliczone</Text>
            </View>
            <View style={{ alignItems: 'center', gap: 4 }}>
              <Text style={{ fontSize: 14, color: '#AAAAAA', textAlign: 'center' }} numberOfLines={1}>
                {completedActivity?.emoji} {completedActivity?.name ?? lastEntry?.activity}
              </Text>
              <Text style={{ fontSize: 13, color: '#555555', textAlign: 'center' }}>
                Wróć jutro po nową aktywność 📅
              </Text>
            </View>
          </View>
        )}

      </View>

    </ScrollView>
  );
}
