import { create } from 'zustand';
import type { ActivityWithPlace } from '@/src/types';

const CACHE_TTL = 15 * 60 * 1000;

type CacheEntry = { data: ActivityWithPlace[]; timestamp: number };

type NearbyCacheStore = {
  cache: Record<string, CacheEntry>;
  get: (key: string) => ActivityWithPlace[] | null;
  set: (key: string, data: ActivityWithPlace[]) => void;
};

export const useNearbyCacheStore = create<NearbyCacheStore>((set, get) => ({
  cache: {},
  get: (key) => {
    const entry = get().cache[key];
    if (!entry || Date.now() - entry.timestamp > CACHE_TTL) return null;
    return entry.data;
  },
  set: (key, data) =>
    set((s) => ({
      cache: { ...s.cache, [key]: { data, timestamp: Date.now() } },
    })),
}));
