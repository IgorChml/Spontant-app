export type WeatherCondition = {
  emoji: string;
  label: string;
};

export function getWeatherFromCode(id: number): WeatherCondition {
  if (id >= 200 && id < 300) return { emoji: '⛈️', label: 'Burza' };
  if (id >= 300 && id < 400) return { emoji: '🌦️', label: 'Mżawka' };
  if (id >= 500 && id < 600) return { emoji: '🌧️', label: 'Deszcz' };
  if (id >= 600 && id < 700) return { emoji: '❄️', label: 'Śnieg' };
  if (id >= 700 && id < 800) return { emoji: '🌫️', label: 'Mgła' };
  if (id === 800) return { emoji: '☀️', label: 'Słonecznie' };
  if (id === 801) return { emoji: '🌤️', label: 'Lekkie zachmurzenie' };
  if (id === 802) return { emoji: '⛅️', label: 'Częściowe zachmurzenie' };
  if (id >= 803) return { emoji: '☁️', label: 'Zachmurzenie' };
  return { emoji: '🌡️', label: 'Nieznana pogoda' };
}
