import type { Achievement } from '@/src/types';

export const ALL_ACHIEVEMENTS: Omit<Achievement, 'earned' | 'earnedAt'>[] = [
  // --- STREAK ---
  { id: 'streak_3',   category: 'streak',   emoji: '🔥', title: 'Pierwsze kroki',      description: '3 dni z rzędu',    threshold: 3,   pointsAwarded: 15 },
  { id: 'streak_7',   category: 'streak',   emoji: '🔥', title: 'Tygodniowa passa',    description: '7 dni z rzędu',    threshold: 7,   pointsAwarded: 30 },
  { id: 'streak_14',  category: 'streak',   emoji: '🔥', title: 'Dwa tygodnie ognia',  description: '14 dni z rzędu',   threshold: 14,  pointsAwarded: 60 },
  { id: 'streak_30',  category: 'streak',   emoji: '🏅', title: 'Miesięczna legenda',  description: '30 dni z rzędu',   threshold: 30,  pointsAwarded: 120 },
  { id: 'streak_100', category: 'streak',   emoji: '👑', title: 'Niezniszczalny',      description: '100 dni z rzędu',  threshold: 100, pointsAwarded: 500 },
  // --- AKTYWNOŚCI ŁĄCZNIE ---
  { id: 'total_5',    category: 'total',    emoji: '⭐', title: 'Dobry start',         description: '5 aktywności',     threshold: 5,   pointsAwarded: 10 },
  { id: 'total_10',   category: 'total',    emoji: '⭐', title: 'W rytmie',            description: '10 aktywności',    threshold: 10,  pointsAwarded: 20 },
  { id: 'total_25',   category: 'total',    emoji: '🌟', title: 'Entuzjasta',          description: '25 aktywności',    threshold: 25,  pointsAwarded: 40 },
  { id: 'total_50',   category: 'total',    emoji: '🌟', title: 'Pół setki',           description: '50 aktywności',    threshold: 50,  pointsAwarded: 80 },
  { id: 'total_100',  category: 'total',    emoji: '💎', title: 'Spontan Pro',         description: '100 aktywności',   threshold: 100, pointsAwarded: 200 },
  // --- BINGO ---
  { id: 'bingo_line_1', category: 'bingo', emoji: '🎯', title: 'Pierwsza linia',      description: '1 linia Bingo',     threshold: 1,  pointsAwarded: 15 },
  { id: 'bingo_line_3', category: 'bingo', emoji: '🎯', title: 'Mistrz linii',        description: '3 linie Bingo',     threshold: 3,  pointsAwarded: 30 },
  { id: 'bingo_full_1', category: 'bingo', emoji: '🏆', title: 'Pełna karta',         description: 'Pełna karta Bingo', threshold: 1,  pointsAwarded: 60 },
  { id: 'bingo_full_3', category: 'bingo', emoji: '🏆', title: 'Kolekcjoner kart',    description: '3 pełne karty',     threshold: 3,  pointsAwarded: 150 },
  // --- TEMATYCZNE ---
  { id: 'outdoor_5',   category: 'outdoor',  emoji: '🌿', title: 'Miłośnik plenerów',  description: '5 aktywności na zewnątrz',   threshold: 5,  pointsAwarded: 20 },
  { id: 'outdoor_15',  category: 'outdoor',  emoji: '🌿', title: 'Odkrywca',            description: '15 aktywności na zewnątrz',  threshold: 15, pointsAwarded: 50 },
  { id: 'outdoor_30',  category: 'outdoor',  emoji: '🏕️', title: 'Dziecko natury',      description: '30 aktywności na zewnątrz',  threshold: 30, pointsAwarded: 100 },
  { id: 'creative_5',  category: 'creative', emoji: '🎨', title: 'Twórcza dusza',       description: '5 kreatywnych aktywności',   threshold: 5,  pointsAwarded: 20 },
  { id: 'creative_15', category: 'creative', emoji: '🎨', title: 'Artysta',             description: '15 kreatywnych aktywności',  threshold: 15, pointsAwarded: 50 },
  { id: 'creative_30', category: 'creative', emoji: '🎭', title: 'Mistrz kreatywności', description: '30 kreatywnych aktywności',  threshold: 30, pointsAwarded: 100 },
  { id: 'quick_5',     category: 'quick',    emoji: '⚡', title: 'Błyskawica',          description: '5 szybkich aktywności',      threshold: 5,  pointsAwarded: 20 },
  { id: 'quick_15',    category: 'quick',    emoji: '⚡', title: 'Zawsze w biegu',      description: '15 szybkich aktywności',     threshold: 15, pointsAwarded: 50 },
  { id: 'ruch_5',      category: 'ruch',     emoji: '🏃', title: 'Aktywny',             description: '5 aktywności ruchowych',     threshold: 5,  pointsAwarded: 20 },
  { id: 'ruch_15',     category: 'ruch',     emoji: '🏃', title: 'Sportowiec',          description: '15 aktywności ruchowych',    threshold: 15, pointsAwarded: 50 },
  { id: 'ruch_30',     category: 'ruch',     emoji: '🥇', title: 'Amator sportu',       description: '30 aktywności ruchowych',    threshold: 30, pointsAwarded: 100 },
];
