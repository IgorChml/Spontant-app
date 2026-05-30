import AsyncStorage from '@react-native-async-storage/async-storage';
import * as Location from 'expo-location';
import { useEffect, useState } from 'react';

const CACHE_KEY = '@antynuda/location';
const CACHE_TTL = 10 * 60 * 1000;

type CachedLocation = {
  latitude: number;
  longitude: number;
  timestamp: number;
};

export type Coords = { latitude: number; longitude: number };

export type UseLocationResult = {
  coords: Coords | null;
  loading: boolean;
  error: string | null;
  permissionDenied: boolean;
};

export function useLocation(): UseLocationResult {
  const [coords, setCoords] = useState<Coords | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [permissionDenied, setPermissionDenied] = useState(false);

  useEffect(() => {
    let active = true;

    (async () => {
      try {
        const raw = await AsyncStorage.getItem(CACHE_KEY);
        if (raw) {
          const cached: CachedLocation = JSON.parse(raw);
          if (Date.now() - cached.timestamp < CACHE_TTL) {
            if (active) {
              setCoords({ latitude: cached.latitude, longitude: cached.longitude });
              setLoading(false);
            }
            return;
          }
        }

        const { status } = await Location.requestForegroundPermissionsAsync();
        if (status !== 'granted') {
          if (active) {
            setPermissionDenied(true);
            setLoading(false);
          }
          return;
        }

        const pos = await Location.getCurrentPositionAsync({
          accuracy: Location.Accuracy.Balanced,
        });

        const fresh: CachedLocation = {
          latitude: pos.coords.latitude,
          longitude: pos.coords.longitude,
          timestamp: Date.now(),
        };
        await AsyncStorage.setItem(CACHE_KEY, JSON.stringify(fresh));

        if (active) {
          setCoords({ latitude: fresh.latitude, longitude: fresh.longitude });
          setLoading(false);
        }
      } catch (e) {
        if (active) {
          setError(e instanceof Error ? e.message : 'Błąd pobierania lokalizacji');
          setLoading(false);
        }
      }
    })();

    return () => {
      active = false;
    };
  }, []);

  return { coords, loading, error, permissionDenied };
}
