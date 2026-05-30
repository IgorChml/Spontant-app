import { apiFetch } from '@/src/lib/api';
import { ACTIVITIES } from '@/src/data/activities';
import type { Activity, ActivityWithPlace, NearbyPlace } from '@/src/types';

const PLACES_BASE = 'https://maps.googleapis.com/maps/api/place/nearbysearch/json';

type PlacesResponse = {
  results: Array<{
    name: string;
    vicinity: string;
    rating?: number;
    geometry: { location: { lat: number; lng: number } };
    place_id: string;
  }>;
  status: string;
};

function haversineMeters(
  lat1: number, lng1: number,
  lat2: number, lng2: number
): number {
  const R = 6371000;
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLng = ((lng2 - lng1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLng / 2) ** 2;
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

export async function enrichWithNearbyPlaces(
  activities: Activity[],
  lat: number,
  lng: number,
  radiusMeters = 4000
): Promise<ActivityWithPlace[]> {
  const apiKey = process.env.EXPO_PUBLIC_GOOGLE_PLACES_API_KEY ?? '';
  const hasKey = apiKey.length > 0 && apiKey !== 'TWOJ_KLUCZ';

  if (!hasKey) {
    return activities.map((a) => ({ ...a }));
  }

  const withLocation = activities.filter((a) => a.requiresLocation && a.searchQuery);
  const withoutLocation = activities.filter((a) => !a.requiresLocation || !a.searchQuery);

  const uniqueQueries = [...new Set(withLocation.map((a) => a.searchQuery!))];

  const queryToPlace = new Map<string, NearbyPlace | undefined>();

  await Promise.allSettled(
    uniqueQueries.map(async (query) => {
      try {
        const url =
          `${PLACES_BASE}?location=${lat},${lng}` +
          `&radius=${radiusMeters}&keyword=${encodeURIComponent(query)}&key=${apiKey}`;
        const data = await apiFetch<PlacesResponse>(url, 6000);
        if (data.results.length > 0) {
          const r = data.results[0];
          const distance = haversineMeters(lat, lng, r.geometry.location.lat, r.geometry.location.lng);
          queryToPlace.set(query, {
            name: r.name,
            address: r.vicinity,
            rating: r.rating,
            lat: r.geometry.location.lat,
            lng: r.geometry.location.lng,
            placeId: r.place_id,
            distance,
          });
        } else {
          queryToPlace.set(query, undefined);
        }
      } catch {
        queryToPlace.set(query, undefined);
      }
    })
  );

  const enriched: ActivityWithPlace[] = [
    ...withLocation.map((a) => ({
      ...a,
      nearbyPlace: queryToPlace.get(a.searchQuery!),
    })),
    ...withoutLocation.map((a) => ({ ...a })),
  ];

  return enriched;
}

export function weightedRandom(activities: ActivityWithPlace[]): ActivityWithPlace {
  const weighted = activities.flatMap((a) =>
    a.nearbyPlace ? [a, a, a] : [a]
  );
  return weighted[Math.floor(Math.random() * weighted.length)];
}

export function filterByDuration(
  activities: ActivityWithPlace[],
  maxMinutes: number
): ActivityWithPlace[] {
  const filtered = activities.filter((a) => a.durationMin <= maxMinutes);
  return filtered.length > 0 ? filtered : activities;
}

export function getTopNearby(
  activities: ActivityWithPlace[],
  max = 8
): ActivityWithPlace[] {
  return activities
    .filter((a) => a.nearbyPlace !== undefined)
    .sort((a, b) => (a.nearbyPlace!.distance ?? 0) - (b.nearbyPlace!.distance ?? 0))
    .slice(0, max);
}
