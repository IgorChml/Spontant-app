import { create } from 'zustand';

const CACHE_TTL = 30 * 60 * 1000;

type WeatherEntry = {
  temp: number;
  weatherId: number;
  cityName: string;
  timestamp: number;
};

type WeatherStore = {
  cache: Record<string, WeatherEntry>;
  setWeather: (key: string, entry: WeatherEntry) => void;
  getWeather: (key: string) => WeatherEntry | null;
};

export const useWeatherStore = create<WeatherStore>((set, get) => ({
  cache: {},
  setWeather: (key, entry) =>
    set((s) => ({ cache: { ...s.cache, [key]: entry } })),
  getWeather: (key) => {
    const entry = get().cache[key];
    if (!entry || Date.now() - entry.timestamp > CACHE_TTL) return null;
    return entry;
  },
}));
