import { Text, View } from 'react-native';

type BadgeType = 'purple' | 'teal' | 'amber';

const BADGE_STYLES: Record<BadgeType, { bg: string; color: string }> = {
  purple: { bg: '#EEEDFE', color: '#534AB7' },
  teal: { bg: '#E1F5EE', color: '#0F6E56' },
  amber: { bg: '#FAEEDA', color: '#854F0B' },
};

interface BadgeProps {
  type: BadgeType;
  label: string;
}

export function Badge({ type, label }: BadgeProps) {
  const { bg, color } = BADGE_STYLES[type];
  return (
    <View style={{ backgroundColor: bg, borderRadius: 20, paddingHorizontal: 10, paddingVertical: 4, alignSelf: 'flex-start' }}>
      <Text style={{ color, fontSize: 12, fontWeight: '500' }}>{label}</Text>
    </View>
  );
}
