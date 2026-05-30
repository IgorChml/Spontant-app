import { useEffect, useRef, useState } from 'react';
import { ACTIVITIES } from '@/src/data/activities';
import { enrichWithNearbyPlaces, filterByDuration, getTopNearby, weightedRandom } from '@/src/lib/filters';
import { useNearbyCacheStore } from '@/src/store/nearby-cache-store';
import type { Coords } from './useLocation';
import type { ActivityWithPlace } from '@/src/types';

export type UseActivityEngineResult = {
  nearbyActivities: ActivityWithPlace[];
  mapMarkers: ActivityWithPlace[];
  loading: boolean;
  rollActivity: (maxMinutes?: number, excludeIds?: string[]) => ActivityWithPlace;
};

export function useActivityEngine(coords: Coords | null): UseActivityEngineResult {
  const { get, set } = useNearbyCacheStore();
  const [activities, setActivities] = useState<ActivityWithPlace[]>([]);
  const [loading, setLoading] = useState(false);
  const abortRef = useRef(false);

  useEffect(() => {
    if (!coords) return;

    const cacheKey = `nearby_${coords.latitude.toFixed(2)}_${coords.longitude.toFixed(2)}`;
    const cached = get(cacheKey);
    if (cached) {
      setActivities(cached);
      return;
    }

    abortRef.current = false;
    setLoading(true);

    enrichWithNearbyPlaces(ACTIVITIES, coords.latitude, coords.longitude)
      .then((enriched) => {
        if (abortRef.current) return;
        set(cacheKey, enriched);
        setActivities(enriched);
      })
      .catch(() => {
        if (!abortRef.current) {
          setActivities(ACTIVITIES.map((a) => ({ ...a })));
        }
      })
      .finally(() => {
        if (!abortRef.current) setLoading(false);
      });

    return () => { abortRef.current = true; };
  }, [coords?.latitude, coords?.longitude]);

  const rollActivity = (maxMinutes?: number, excludeIds?: string[]): ActivityWithPlace => {
    let pool = maxMinutes ? filterByDuration(activities, maxMinutes) : activities;
    if (excludeIds && excludeIds.length > 0 && pool.length > excludeIds.length + 4) {
      pool = pool.filter((a) => !excludeIds.includes(a.id));
    }
    const src = pool.length > 0 ? pool : ACTIVITIES.map((a) => ({ ...a }));
    return weightedRandom(src);
  };

  const mapMarkers = getTopNearby(activities);

  return { nearbyActivities: activities, mapMarkers, loading, rollActivity };
}
