import { useEffect, useRef, useState } from 'react';
import { Animated, Linking, Platform, Pressable, Text, View } from 'react-native';
import MapView, { Circle, Marker, Callout, PROVIDER_GOOGLE } from 'react-native-maps';
import type { Coords } from '@/src/hooks/useLocation';
import type { ActivityWithPlace } from '@/src/types';
import { theme } from '@/src/theme';

const DARK_MAP_STYLE = [
  { elementType: 'geometry', stylers: [{ color: '#1a1a2e' }] },
  { elementType: 'labels.text.fill', stylers: [{ color: '#8a8a9a' }] },
  { elementType: 'labels.text.stroke', stylers: [{ color: '#1a1a2e' }] },
  { featureType: 'road', elementType: 'geometry', stylers: [{ color: '#2a2a3e' }] },
  { featureType: 'road.arterial', elementType: 'geometry', stylers: [{ color: '#2d2d4e' }] },
  { featureType: 'poi', elementType: 'geometry', stylers: [{ color: '#1e1e30' }] },
  { featureType: 'water', elementType: 'geometry', stylers: [{ color: '#0d0d1a' }] },
  { featureType: 'transit', elementType: 'geometry', stylers: [{ color: '#2f3948' }] },
];

interface NearbyMapProps {
  userLocation: Coords | null;
  markers: ActivityWithPlace[];
  loading: boolean;
  permissionDenied: boolean;
  height?: number;
}

function MapSkeleton({ height = 220 }: { height?: number }) {
  const shimmer = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.loop(
      Animated.sequence([
        Animated.timing(shimmer, { toValue: 1, duration: 900, useNativeDriver: true }),
        Animated.timing(shimmer, { toValue: 0, duration: 900, useNativeDriver: true }),
      ])
    ).start();
  }, [shimmer]);

  const opacity = shimmer.interpolate({ inputRange: [0, 1], outputRange: [0.3, 0.7] });

  return (
    <Animated.View style={[skeleton, { opacity, height }]}>
      <Text style={skeletonText}>📍 Ładowanie mapy…</Text>
    </Animated.View>
  );
}

function PermissionBanner({ height = 64 }: { height?: number }) {
  return (
    <View style={permissionBanner}>
      <Text style={permissionText}>
        📍 Włącz lokalizację aby zobaczyć miejsca w pobliżu
      </Text>
      <Pressable onPress={() => Linking.openSettings()} style={permissionBtn}>
        <Text style={permissionBtnText}>Włącz</Text>
      </Pressable>
    </View>
  );
}

function formatDistance(meters: number): string {
  return meters < 1000
    ? `${Math.round(meters)}m`
    : `${(meters / 1000).toFixed(1)}km`;
}

export function NearbyMap({ userLocation, markers, loading, permissionDenied, height = 220 }: NearbyMapProps) {
  const [selectedPlace, setSelectedPlace] = useState<ActivityWithPlace | null>(null);

  if (permissionDenied) return <PermissionBanner height={height} />;
  if (loading || !userLocation) return <MapSkeleton height={height} />;

  const region = {
    latitude: userLocation.latitude,
    longitude: userLocation.longitude,
    latitudeDelta: 0.05,
    longitudeDelta: 0.05,
  };

  return (
    <View style={[mapContainer, { height }]}>
      <MapView
        style={map}
        provider={Platform.OS === 'android' ? PROVIDER_GOOGLE : undefined}
        region={region}
        customMapStyle={DARK_MAP_STYLE}
        showsUserLocation={false}
        showsMyLocationButton={false}
        toolbarEnabled={false}
        onPress={() => setSelectedPlace(null)}
      >
        {/* Circle around user */}
        <Circle
          center={{ latitude: userLocation.latitude, longitude: userLocation.longitude }}
          radius={4000}
          strokeColor={`${theme.colors.primary}55`}
          fillColor={`${theme.colors.primary}18`}
          strokeWidth={1}
        />

        {/* User dot */}
        <Marker
          coordinate={{ latitude: userLocation.latitude, longitude: userLocation.longitude }}
          anchor={{ x: 0.5, y: 0.5 }}
          tracksViewChanges={false}
        >
          <View style={userMarkerOuter}>
            <View style={userMarkerInner} />
          </View>
        </Marker>

        {/* Activity markers */}
        {markers.map((act) =>
          act.nearbyPlace ? (
            <Marker
              key={act.id}
              coordinate={{ latitude: act.nearbyPlace.lat, longitude: act.nearbyPlace.lng }}
              anchor={{ x: 0.5, y: 0.5 }}
              tracksViewChanges={false}
              onPress={() => setSelectedPlace(act)}
            >
              <View style={markerContainer}>
                <Text style={markerEmoji}>{act.emoji}</Text>
              </View>
              <Callout tooltip onPress={() => {}}>
                <View style={callout}>
                  <Text style={calloutTitle} numberOfLines={1}>
                    {act.nearbyPlace.name}
                  </Text>
                  <Text style={calloutAddress} numberOfLines={1}>
                    📍 {act.nearbyPlace.address}
                  </Text>
                  <Text style={calloutDistance}>
                    {formatDistance(act.nearbyPlace.distance)}
                  </Text>
                </View>
              </Callout>
            </Marker>
          ) : null
        )}
      </MapView>

      {markers.length > 0 && (
        <View style={badgeContainer}>
          <Text style={badgeText}>{markers.length} miejsc w pobliżu</Text>
        </View>
      )}
    </View>
  );
}

// ─── Styles ────────────────────────────────────────────────────────────────────

const mapContainer: object = {
  height: 220,
  borderRadius: 16,
  overflow: 'hidden',
  marginBottom: 4,
};

const map: object = { flex: 1 };

const skeleton: object = {
  height: 220,
  borderRadius: 16,
  backgroundColor: theme.colors.surface,
  alignItems: 'center',
  justifyContent: 'center',
  marginBottom: 4,
};

const skeletonText: object = {
  fontSize: 13,
  color: theme.colors.textTertiary,
};

const permissionBanner: object = {
  height: 64,
  borderRadius: 14,
  backgroundColor: theme.colors.surfaceElevated,
  borderWidth: 0.5,
  borderColor: '#2A2A3E',
  flexDirection: 'row',
  alignItems: 'center',
  justifyContent: 'space-between',
  paddingHorizontal: 16,
  marginBottom: 4,
};

const permissionText: object = {
  flex: 1,
  fontSize: 12,
  color: theme.colors.textSecondary,
};

const permissionBtn: object = {
  backgroundColor: theme.colors.primary,
  borderRadius: 8,
  paddingHorizontal: 12,
  paddingVertical: 6,
  marginLeft: 10,
};

const permissionBtnText: object = {
  fontSize: 12,
  fontWeight: '700',
  color: '#fff',
};

const userMarkerOuter: object = {
  width: 20,
  height: 20,
  borderRadius: 10,
  backgroundColor: `${theme.colors.primary}40`,
  alignItems: 'center',
  justifyContent: 'center',
};

const userMarkerInner: object = {
  width: 10,
  height: 10,
  borderRadius: 5,
  backgroundColor: '#ffffff',
  borderWidth: 2,
  borderColor: theme.colors.primary,
};

const markerContainer: object = {
  width: 36,
  height: 36,
  borderRadius: 18,
  backgroundColor: '#1A1A2E',
  borderWidth: 2,
  borderColor: theme.colors.primary,
  alignItems: 'center',
  justifyContent: 'center',
};

const markerEmoji: object = { fontSize: 18 };

const callout: object = {
  backgroundColor: '#1A1A2E',
  borderRadius: 10,
  padding: 10,
  width: 180,
  borderWidth: 0.5,
  borderColor: '#2A2A3E',
  shadowColor: '#000',
  shadowOffset: { width: 0, height: 2 },
  shadowOpacity: 0.3,
  shadowRadius: 4,
};

const calloutTitle: object = {
  color: '#F5F5F5',
  fontSize: 13,
  fontWeight: '600',
  marginBottom: 3,
};

const calloutAddress: object = {
  color: '#9E9E9E',
  fontSize: 11,
  marginBottom: 3,
};

const calloutDistance: object = {
  color: '#7F77DD',
  fontSize: 11,
  fontWeight: '500',
};

const badgeContainer: object = {
  position: 'absolute',
  top: 10,
  right: 10,
  backgroundColor: 'rgba(0,0,0,0.6)',
  borderRadius: 12,
  paddingHorizontal: 10,
  paddingVertical: 4,
};

const badgeText: object = {
  fontSize: 11,
  color: '#ffffff',
  fontWeight: '600',
};
