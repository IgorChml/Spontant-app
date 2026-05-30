import { Pressable, ScrollView, Text, View } from 'react-native';
import { theme } from '@/src/theme';

export const TIME_OPTIONS = [
  { label: '5 min', minutes: 5 },
  { label: '15 min', minutes: 15 },
  { label: '30 min', minutes: 30 },
  { label: '1 godz', minutes: 60 },
  { label: '2 godz', minutes: 120 },
  { label: 'Cały dzień', minutes: 480 },
] as const;

interface TimeSliderProps {
  selected: number;
  onChange: (minutes: number) => void;
}

export function TimeSlider({ selected, onChange }: TimeSliderProps) {
  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      contentContainerStyle={track}
      style={{ flexShrink: 0 }}
    >
      {TIME_OPTIONS.map(({ label, minutes }) => {
        const active = selected === minutes;
        return (
          <Pressable
            key={minutes}
            onPress={() => onChange(minutes)}
            style={[chip, active && activeChip]}
          >
            <Text style={[chipText, active && activeChipText]}>{label}</Text>
          </Pressable>
        );
      })}
    </ScrollView>
  );
}

const track: object = {
  flexDirection: 'row',
  gap: theme.spacing.xs,
  alignItems: 'center',
};

const chip: object = {
  height: 44,
  paddingHorizontal: theme.spacing.md,
  borderRadius: 22,
  borderWidth: 1,
  borderColor: theme.card.border,
  backgroundColor: theme.card.background,
  alignItems: 'center',
  justifyContent: 'center',
};

const activeChip: object = {
  backgroundColor: theme.colors.primary,
  borderColor: theme.colors.primary,
};

const chipText: object = {
  fontSize: 14,
  fontWeight: '500',
  color: theme.colors.textSecondary,
};

const activeChipText: object = {
  color: '#fff',
  fontWeight: '700',
};
