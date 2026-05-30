import { useEffect, useState } from 'react';
import { apiFetch } from '@/src/lib/api';
import type { Coords } from './useLocation';

const PLACES_BASE = 'https://maps.googleapis.com/maps/api/place/nearbysearch/json';

export type NearbyPlace = {
  name: string;
  address: string;
  lat: number;
  lng: number;
};

export type UseNearbyPlaceResult = {
  place: NearbyPlace | null;
  loading: boolean;
  error: string | null;
  hasApiKey: boolean;
};

type PlacesResponse = {
  results: Array<{
    name: string;
    vicinity: string;
    geometry: { location: { lat: number; lng: number } };
  }>;
  status: string;
};

export function useNearbyPlace(
  searchQuery: string | undefined,
  coords: Coords | null,
  enabled: boolean
): UseNearbyPlaceResult {
  const [place, setPlace] = useState<NearbyPlace | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const apiKey = process.env.EXPO_PUBLIC_GOOGLE_PLACES_API_KEY ?? '';
  const hasApiKey = apiKey.length > 0 && apiKey !== 'TWOJ_KLUCZ';

  useEffect(() => {
    if (!enabled || !searchQuery || !coords || !hasApiKey) return;

    let active = true;
    setLoading(true);
    setError(null);
    setPlace(null);

    const url =
      `${PLACES_BASE}?location=${coords.latitude},${coords.longitude}` +
      `&radius=1500&keyword=${encodeURIComponent(searchQuery)}&key=${apiKey}`;

    apiFetch<PlacesResponse>(url)
      .then((data) => {
        if (!active) return;
        if (data.results.length > 0) {
          const r = data.results[0];
          setPlace({
            name: r.name,
            address: r.vicinity,
            lat: r.geometry.location.lat,
            lng: r.geometry.location.lng,
          });
        }
      })
      .catch((e: unknown) => {
        if (!active) return;
        setError(e instanceof Error ? e.message : 'Błąd wyszukiwania');
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => { active = false; };
  }, [enabled, searchQuery, coords?.latitude, coords?.longitude, hasApiKey]);

  return { place, loading, error, hasApiKey };
}
