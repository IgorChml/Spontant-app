import AsyncStorage from '@react-native-async-storage/async-storage';
import { useRouter } from 'expo-router';
import { useRef, useState } from 'react';
import {
  NativeScrollEvent,
  NativeSyntheticEvent,
  Pressable,
  ScrollView,
  Text,
  View,
  useWindowDimensions,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { theme } from '@/src/theme';

const SLIDES = [
  {
    emoji: '🎲',
    title: 'Witaj w Spontan!',
    subtitle:
      'Spontan proponuje Ci aktywności dopasowane do pogody, pory dnia i Twojej okolicy. Zero planowania — wylosuj i działaj.',
  },
  {
    emoji: '📍',
    title: 'Znajdziemy coś w pobliżu',
    subtitle:
      'Gdy wylosujesz aktywność na zewnątrz, pokażemy Ci najbliższe miejsce gdzie możesz ją zrealizować.',
  },
  {
    emoji: '⏱️',
    title: 'Zawsze coś do zrobienia',
    subtitle:
      'Masz 10 minut czy cały dzień? Spontan dobiera aktywności do Twojego tempa i nastroju.',
  },
];

export default function OnboardingScreen() {
  const router = useRouter();
  const { width } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const scrollRef = useRef<ScrollView>(null);
  const [currentSlide, setCurrentSlide] = useState(0);

  const handleMomentumScrollEnd = (e: NativeSyntheticEvent<NativeScrollEvent>) => {
    const page = Math.round(e.nativeEvent.contentOffset.x / width);
    setCurrentSlide(page);
  };

  const goNext = () => {
    const next = currentSlide + 1;
    scrollRef.current?.scrollTo({ x: next * width, animated: true });
    setCurrentSlide(next);
  };

  const handleStart = async () => {
    await AsyncStorage.setItem('antynuda_onboarding_done', 'true');
    router.replace('/');
  };

  const isLast = currentSlide === SLIDES.length - 1;

  return (
    <View style={{ flex: 1, backgroundColor: theme.colors.background, paddingTop: insets.top }}>
      <ScrollView
        ref={scrollRef}
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        onMomentumScrollEnd={handleMomentumScrollEnd}
        scrollEventThrottle={16}
        bounces={false}
      >
        {SLIDES.map((slide, i) => (
          <View
            key={i}
            style={{ width, flex: 1, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 32, gap: 20 }}
          >
            <Text style={{ fontSize: 96 }}>{slide.emoji}</Text>
            <Text style={titleStyle}>{slide.title}</Text>
            <Text style={subtitleStyle}>{slide.subtitle}</Text>
          </View>
        ))}
      </ScrollView>

      <View style={{ paddingHorizontal: 24, paddingBottom: insets.bottom + 24, gap: 20 }}>
        <View style={{ flexDirection: 'row', justifyContent: 'center', gap: 8 }}>
          {SLIDES.map((_, i) => (
            <View
              key={i}
              style={{
                height: 6,
                width: i === currentSlide ? 20 : 6,
                borderRadius: 3,
                backgroundColor: i === currentSlide ? theme.colors.primary : 'rgba(255,255,255,0.25)',
              }}
            />
          ))}
        </View>

        <Pressable
          style={[buttonStyle, { backgroundColor: isLast ? theme.colors.accentTeal : theme.colors.primary }]}
          onPress={isLast ? handleStart : goNext}
        >
          <Text style={buttonTextStyle}>
            {isLast ? 'Zacznij przygodę 🎲' : 'Dalej →'}
          </Text>
        </Pressable>
      </View>
    </View>
  );
}

const titleStyle: object = {
  fontSize: 30,
  fontWeight: '800',
  color: theme.colors.textPrimary,
  textAlign: 'center',
};

const subtitleStyle: object = {
  fontSize: 16,
  lineHeight: 24,
  color: theme.colors.textSecondary,
  textAlign: 'center',
};

const buttonStyle: object = {
  borderRadius: 14,
  borderCurve: 'continuous' as const,
  paddingVertical: 18,
  alignItems: 'center',
};

const buttonTextStyle: object = {
  fontSize: 18,
  fontWeight: '700',
  color: '#fff',
};
