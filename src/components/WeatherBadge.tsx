import { useEffect, useRef, useState } from 'react';
import { Animated, Linking, Modal, Pressable, Text, View } from 'react-native';
import { useLocation } from '@/src/hooks/useLocation';
import { useWeather } from '@/src/hooks/useWeather';
import { theme } from '@/src/theme';

export function WeatherBadge() {
  const { coords, loading: locLoading, permissionDenied } = useLocation();
  const {
    temp,
    condition,
    cityName,
    loading: weatherLoading,
    offline,
  } = useWeather(coords);
  const [modalVisible, setModalVisible] = useState(false);
  const opacity = useRef(new Animated.Value(0)).current;
  const loading = locLoading || weatherLoading;

  useEffect(() => {
    if (permissionDenied) setModalVisible(true);
  }, [permissionDenied]);

  useEffect(() => {
    if (!loading) {
      Animated.timing(opacity, {
        toValue: 1,
        duration: 400,
        useNativeDriver: true,
      }).start();
    }
  }, [loading, opacity]);

  if (loading) {
    return (
      <View style={[badge, { opacity: 0.35 }]}>
        <Text style={label}>Pobieranie pogody…</Text>
      </View>
    );
  }

  return (
    <>
      <Animated.View style={{ opacity }}>
        {offline && (
          <View style={badge}>
            <Text style={emojiStyle}>☁️</Text>
            <Text style={label}>Tryb offline</Text>
          </View>
        )}

        {permissionDenied && !offline && (
          <Pressable style={badge} onPress={() => setModalVisible(true)}>
            <Text style={emojiStyle}>📍</Text>
            <Text style={label}>Brak dostępu do lokalizacji</Text>
          </Pressable>
        )}

        {!offline && !permissionDenied && cityName ? (
          <View style={badge}>
            <Text style={emojiStyle}>{condition.emoji}</Text>
            <View style={{ gap: 2 }}>
              <Text style={tempStyle}>{temp}°C</Text>
              <Text style={label}>
                {condition.label} · {cityName}
              </Text>
            </View>
          </View>
        ) : null}
      </Animated.View>

      <Modal
        visible={modalVisible}
        transparent
        animationType="fade"
        onRequestClose={() => setModalVisible(false)}
      >
        <View style={overlay}>
          <View style={modalCard}>
            <Text style={modalTitle}>Dlaczego potrzebujemy lokalizacji?</Text>
            <Text style={modalBody}>
              AntyNuda używa Twojej lokalizacji, aby pokazywać aktualną pogodę
              i proponować aktywności dopasowane do warunków w Twoim otoczeniu.
            </Text>
            <Pressable
              style={primaryBtn}
              onPress={() => {
                setModalVisible(false);
                Linking.openSettings();
              }}
            >
              <Text style={primaryBtnText}>Otwórz ustawienia</Text>
            </Pressable>
            <Pressable style={secondaryBtn} onPress={() => setModalVisible(false)}>
              <Text style={secondaryBtnText}>Nie teraz</Text>
            </Pressable>
          </View>
        </View>
      </Modal>
    </>
  );
}

const badge: object = {
  flexDirection: 'row',
  alignItems: 'center',
  gap: theme.spacing.sm,
  backgroundColor: theme.colors.surface,
  borderWidth: 0.5,
  borderColor: theme.colors.border,
  borderRadius: 20,
  paddingHorizontal: theme.spacing.md,
  paddingVertical: theme.spacing.sm,
  alignSelf: 'flex-start',
};

const emojiStyle: object = { fontSize: 28 };

const tempStyle: object = {
  fontSize: 20,
  fontWeight: '600',
  color: theme.colors.text,
};

const label: object = {
  fontSize: 13,
  color: theme.colors.textSecondary,
};

const overlay: object = {
  flex: 1,
  backgroundColor: 'rgba(0,0,0,0.6)',
  justifyContent: 'flex-end',
  padding: theme.spacing.md,
};

const modalCard: object = {
  backgroundColor: '#1c1c1e',
  borderRadius: 24,
  borderCurve: 'continuous' as const,
  padding: theme.spacing.lg,
  gap: theme.spacing.md,
  marginBottom: theme.spacing.md,
};

const modalTitle: object = {
  fontSize: 18,
  fontWeight: '700',
  color: theme.colors.text,
  textAlign: 'center',
};

const modalBody: object = {
  fontSize: 15,
  lineHeight: 22,
  color: theme.colors.textSecondary,
  textAlign: 'center',
};

const primaryBtn: object = {
  backgroundColor: theme.colors.accent,
  borderRadius: 14,
  borderCurve: 'continuous' as const,
  paddingVertical: 12,
  alignItems: 'center',
};

const primaryBtnText: object = {
  fontSize: 16,
  fontWeight: '600',
  color: '#fff',
};

const secondaryBtn: object = {
  alignItems: 'center',
  paddingVertical: theme.spacing.xs,
};

const secondaryBtnText: object = {
  fontSize: 15,
  color: theme.colors.textSecondary,
};
