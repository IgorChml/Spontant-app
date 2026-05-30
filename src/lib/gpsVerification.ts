import * as Location from 'expo-location';
import { apiFetch } from '@/src/lib/api';

const PLACES_BASE = 'https://maps.googleapis.com/maps/api/place/nearbysearch/json';

export async function verifyLocationForActivity(
  searchQuery: string,
  radiusMeters = 500
): Promise<boolean> {
  try {
    const loc = await Location.getCurrentPositionAsync({
      accuracy: Location.Accuracy.Balanced,
    });
    const { latitude, longitude } = loc.coords;

    const apiKey = process.env.EXPO_PUBLIC_GOOGLE_PLACES_API_KEY ?? '';
    if (!apiKey || apiKey === 'TWOJ_KLUCZ') return false;

    const url =
      `${PLACES_BASE}?location=${latitude},${longitude}` +
      `&radius=${radiusMeters}&keyword=${encodeURIComponent(searchQuery)}&key=${apiKey}`;

    const data = await apiFetch<{ results: unknown[]; status: string }>(url, 6000);
    return data.results.length > 0;
  } catch {
    return false;
  }
}
