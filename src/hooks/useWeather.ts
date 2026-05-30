import { useEffect, useState } from 'react';
import { useWeatherStore } from '@/src/store/weather-store';
import { getWeatherFromCode, type WeatherCondition } from '@/src/utils/weather-codes';
import type { Coords } from './useLocation';

const API_BASE = 'https://api.openweathermap.org/data/2.5/weather';

type WeatherResult = {
  temp: number;
  condition: WeatherCondition;
  cityName: string;
};

export type UseWeatherResult = WeatherResult & {
  loading: boolean;
  error: string | null;
  offline: boolean;
};

export function useWeather(coords: Coords | null): UseWeatherResult {
  const { getWeather, setWeather } = useWeatherStore();
  const [result, setResult] = useState<WeatherResult | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [offline, setOffline] = useState(false);

  useEffect(() => {
    if (!coords) return;

    const key = `${coords.latitude.toFixed(2)},${coords.longitude.toFixed(2)}`;
    const cached = getWeather(key);
    if (cached) {
      setResult({
        temp: cached.temp,
        condition: getWeatherFromCode(cached.weatherId),
        cityName: cached.cityName,
      });
      return;
    }

    let active = true;
    setLoading(true);
    setError(null);
    setOffline(false);

    const apiKey = process.env.EXPO_PUBLIC_OPENWEATHER_API_KEY;
    const url =
      `${API_BASE}?lat=${coords.latitude}&lon=${coords.longitude}` +
      `&units=metric&lang=pl&appid=${apiKey}`;

    fetch(url)
      .then((res) => {
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        return res.json() as Promise<{
          weather: Array<{ id: number }>;
          main: { temp: number };
          name: string;
        }>;
      })
      .then((data) => {
        if (!active) return;
        const weatherId = data.weather[0].id;
        const temp = Math.round(data.main.temp);
        const cityName = data.name;
        setWeather(key, { temp, weatherId, cityName, timestamp: Date.now() });
        setResult({ temp, condition: getWeatherFromCode(weatherId), cityName });
      })
      .catch((e: unknown) => {
        if (!active) return;
        if (e instanceof TypeError) {
          setOffline(true);
        } else {
          setError(e instanceof Error ? e.message : 'Błąd pobierania pogody');
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [coords?.latitude, coords?.longitude]);

  return {
    temp: result?.temp ?? 0,
    condition: result?.condition ?? { emoji: '🌡️', label: '' },
    cityName: result?.cityName ?? '',
    loading,
    error,
    offline,
  };
}
