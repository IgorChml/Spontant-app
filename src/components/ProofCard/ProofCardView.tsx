import React from 'react';
import { Text, View } from 'react-native';
import { Image } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';
import type { Activity } from '@/src/types';
import { getActivityGradient } from '@/src/data/activities';

export const CARD_WIDTH = 360;
export const CARD_HEIGHT = 640;
const MEDIA_HEIGHT = 256;

export interface ProofCardData {
  activity: Activity;
  userPhoto?: string;
  cityName?: string;
  weatherLabel?: string;
  selectedTime?: number;
  formattedTime?: string;
}

function formatDate(): string {
  return new Date().toLocaleDateString('pl-PL', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });
}

export const ProofCardView = React.forwardRef<View, ProofCardData>(
  ({ activity, userPhoto, cityName, weatherLabel, formattedTime }, ref) => {
    const gradient = getActivityGradient(activity) as [string, string];

    return (
      <View
        ref={ref}
        collapsable={false}
        style={{ width: CARD_WIDTH, height: CARD_HEIGHT, overflow: 'hidden', borderRadius: 24 }}
      >
        <LinearGradient
          colors={gradient}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={{ flex: 1 }}
        >
          {/* Header — bigger Spontan brand */}
          <View style={header}>
            <Text style={headerBrand}>Spontan</Text>
            <Text style={headerDate}>{formatDate()}</Text>
          </View>

          {/* Media area */}
          <View style={{ height: MEDIA_HEIGHT, margin: 16, borderRadius: 16, overflow: 'hidden' }}>
            {userPhoto ? (
              <Image
                source={{ uri: userPhoto }}
                style={{ width: '100%', height: '100%' }}
                contentFit="cover"
              />
            ) : (
              <View style={emojiArea}>
                <Text style={{ fontSize: 110 }}>{activity.emoji}</Text>
              </View>
            )}
          </View>

          {/* Bottom white info container */}
          <View style={infoContainer}>
            <View style={activityRow}>
              <Text style={{ fontSize: 32 }}>{activity.emoji}</Text>
              <Text style={activityName} numberOfLines={2}>{activity.name}</Text>
            </View>

            <View style={divider} />

            <View style={metaRow}>
              {cityName ? <Text style={metaItem}>📍 {cityName}</Text> : null}
              {formattedTime ? <Text style={metaItem}>⏱️ {formattedTime}</Text> : null}
              {weatherLabel ? <Text style={metaItem}>☁️ {weatherLabel}</Text> : null}
            </View>

            {/* Branding footer — visible at scale 0.82 */}
            <View style={brandingFooter}>
              <Text style={brandingAppName}>SPONTAN</Text>
              <Text style={brandingDot}>·</Text>
              <Text style={brandingTagline}>wylosuj swój następny krok</Text>
            </View>
          </View>
        </LinearGradient>
      </View>
    );
  }
);

ProofCardView.displayName = 'ProofCardView';

const header: object = {
  flexDirection: 'row',
  justifyContent: 'space-between',
  alignItems: 'center',
  paddingHorizontal: 16,
  paddingTop: 14,
  paddingBottom: 8,
};

const headerBrand: object = {
  fontSize: 16,
  fontWeight: '700',
  color: '#FFFFFF',
  letterSpacing: 0.5,
};

const headerDate: object = {
  fontSize: 12,
  color: 'rgba(255,255,255,0.65)',
};

const emojiArea: object = {
  flex: 1,
  alignItems: 'center',
  justifyContent: 'center',
  backgroundColor: 'rgba(255,255,255,0.12)',
};

const infoContainer: object = {
  flex: 1,
  backgroundColor: '#FFFFFF',
  borderTopLeftRadius: 24,
  borderTopRightRadius: 24,
  padding: 20,
  gap: 10,
};

const activityRow: object = {
  flexDirection: 'row',
  alignItems: 'center',
  gap: 12,
};

const activityName: object = {
  flex: 1,
  fontSize: 20,
  fontWeight: '700',
  color: '#111111',
  lineHeight: 26,
};

const divider: object = {
  height: 0.5,
  backgroundColor: '#E5E5E5',
};

const metaRow: object = {
  flexDirection: 'row',
  flexWrap: 'wrap',
  gap: 6,
};

const metaItem: object = {
  fontSize: 12,
  color: '#555555',
  backgroundColor: '#F5F5F5',
  paddingHorizontal: 10,
  paddingVertical: 4,
  borderRadius: 12,
};

const brandingFooter: object = {
  marginTop: 'auto' as unknown as number,
  paddingTop: 10,
  borderTopWidth: 0.5,
  borderTopColor: 'rgba(127,119,221,0.3)',
  flexDirection: 'row',
  alignItems: 'center',
  justifyContent: 'center',
  gap: 6,
};

const brandingAppName: object = {
  fontSize: 11,
  color: '#7F77DD',
  fontWeight: '600',
  letterSpacing: 1.5,
};

const brandingDot: object = {
  fontSize: 11,
  color: '#AAAAAA',
};

const brandingTagline: object = {
  fontSize: 11,
  color: '#AAAAAA',
};
