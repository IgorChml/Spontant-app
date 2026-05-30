# 📱 Spontan — Dokumentacja Projektu

> **Wersja:** 1.0.0 | **Data:** 2026-05-22 | **SDK:** Expo 55

---

## Spis treści

1. [Przegląd projektu](#1-przegląd-projektu)
2. [Architektura projektu](#2-architektura-projektu)
3. [Ekrany aplikacji](#3-ekrany-aplikacji)
4. [Komponenty](#4-komponenty)
5. [Hooks](#5-hooks)
6. [Store Zustand](#6-store-zustand)
7. [Typy TypeScript](#7-typy-typescript)
8. [Stałe i konfiguracja designu](#8-stałe-i-konfiguracja-designu)
9. [Dane aktywności](#9-dane-aktywności)
10. [Biblioteki pomocnicze](#10-biblioteki-pomocnicze)
11. [Integracje zewnętrzne](#11-integracje-zewnętrzne)
12. [Zmienne środowiskowe](#12-zmienne-środowiskowe)
13. [Konfiguracja projektu](#13-konfiguracja-projektu)
14. [Funkcje biznesowe](#14-funkcje-biznesowe)
15. [Znane problemy i ograniczenia](#15-znane-problemy-i-ograniczenia)
16. [Roadmap — niezaimplementowane funkcje](#16-roadmap--niezaimplementowane-funkcje)
17. [Instrukcja uruchomienia](#17-instrukcja-uruchomienia)

---

## 1. Przegląd projektu

### Opis

**Spontan** to aplikacja mobilna (iOS + Android) pomagająca użytkownikom przełamywać codzienną rutynę. Aplikacja losuje aktywności dopasowane do dostępnego czasu, aktualnej pogody i pobliskich miejsc. System gamifikacji (Bingo, weryfikacja trzystopniowa, Proof Card) nagradza i motywuje do działania.

**Nazwa pakietu:** `com.antynuda.app`  
**Język UI:** Polski  
**Motyw:** Ciemny (dark-only)  
**Tagline:** *Wylosuj swój następny krok*

### Stack technologiczny

| Kategoria | Biblioteka | Wersja |
|---|---|---|
| **Runtime** | React Native | 0.83.6 |
| **Framework** | Expo SDK | ~55.0.26 |
| **Nawigacja** | Expo Router | ~55.0.16 |
| **UI** | React | 19.2.0 |
| **State** | Zustand | ^5.0.13 |
| **Persystencja** | @react-native-async-storage/async-storage | 2.2.0 |
| **Mapy** | react-native-maps | 1.27.2 |
| **Lokalizacja** | expo-location | ~55.1.10 |
| **Zdjęcia** | expo-image-picker | ~55.0.20 |
| **Galeria** | expo-media-library | ~55.0.17 |
| **Udostępnianie** | expo-sharing | ~55.0.20 |
| **Gradient** | expo-linear-gradient | ~55.0.14 |
| **Screen capture** | react-native-view-shot | ^4.0.3 |
| **Ikony** | @expo/vector-icons | ^15.1.1 |
| **Haptyki** | expo-haptics | ~55.0.14 |
| **Daty** | date-fns | ^4.2.1 |
| **Gesty** | react-native-gesture-handler | ~2.30.0 |
| **Typografia** | TypeScript | ~5.9.2 |

---

## 2. Architektura projektu

### Struktura katalogów

```
AntyNuda/
├── app/                           # Ekrany (Expo Router — file-based routing)
│   ├── _layout.tsx                # Root: Stack + ThemeProvider + GestureHandlerRootView
│   ├── onboarding.tsx             # Onboarding (3 slajdy, jednorazowy)
│   ├── +not-found.tsx             # Ekran 404
│   └── (app)/                     # Chroniona część (sprawdza onboarding)
│       ├── _layout.tsx            # Tabs (Dom / Odkryj / Historia / Profil)
│       ├── (home)/
│       │   ├── _layout.tsx        # Stack dla zakładki Dom
│       │   ├── index.tsx          # Ekran główny (mapa, pogoda, losowanie)
│       │   └── activity.tsx       # Ekran aktywności (timer, weryfikacja, ProofCard)
│       ├── (discover)/
│       │   ├── _layout.tsx        # Stack dla zakładki Odkryj
│       │   └── index.tsx          # Przeglądanie aktywności + Bingo preview
│       ├── (history)/
│       │   ├── _layout.tsx        # Stack dla zakładki Historia
│       │   └── index.tsx          # Lista historii aktywności
│       └── (profile)/
│           ├── _layout.tsx        # Stack dla zakładki Profil
│           └── index.tsx          # Statystyki + ustawienia
│
├── src/
│   ├── components/                # Komponenty wielokrotnego użytku
│   │   ├── Badge.tsx
│   │   ├── WeatherBadge.tsx
│   │   ├── TimeSlider.tsx
│   │   ├── NearbyMap.tsx
│   │   ├── BingoCard.tsx
│   │   ├── BingoCompletionModal.tsx
│   │   └── ProofCard/
│   │       ├── ProofCardView.tsx
│   │       ├── ProofCardModal.tsx
│   │       └── useProofCard.ts
│   ├── hooks/                     # Custom React hooks
│   │   ├── useLocation.ts
│   │   ├── useWeather.ts
│   │   ├── useNearbyPlace.ts
│   │   ├── useActivityEngine.ts
│   │   └── useActivityTimer.ts
│   ├── store/                     # Zustand stores
│   │   ├── weather-store.ts
│   │   ├── nearby-cache-store.ts
│   │   ├── bingo-store.ts
│   │   └── history-store.ts
│   ├── lib/                       # Logika biznesowa / utils
│   │   ├── api.ts
│   │   ├── filters.ts
│   │   ├── verificationLogic.ts
│   │   └── gpsVerification.ts
│   ├── data/
│   │   └── activities.ts          # Baza 110 aktywności
│   ├── utils/
│   │   ├── weather-codes.ts       # OpenWeather ID → emoji/label
│   │   └── format-date.ts         # Formatowanie dat względnych
│   ├── types/
│   │   └── index.ts               # Globalne typy TypeScript
│   └── theme.ts                   # Design tokens
│
├── assets/                        # Ikony, splash screen
├── app.json                       # Konfiguracja Expo
├── babel.config.js
├── metro.config.js
├── tsconfig.json
└── .env.local                     # Klucze API (nie w repozytorium)
```

### Schemat nawigacji

```
Root Stack (headerShown: false)
├── /onboarding          → OnboardingScreen (jednorazowy przy pierwszym uruchomieniu)
└── /(app)               → Tabs
    ├── /(home)           → Stack (headerShown: false)
    │   ├── /            → HomeScreen
    │   └── /activity    → ActivityScreen (params: minutes)
    ├── /(discover)       → Stack (headerShown: false)
    │   └── /            → DiscoverScreen
    ├── /(history)        → Stack (headerShown: false)
    │   └── /            → HistoryScreen
    └── /(profile)        → Stack (headerShown: false)
        └── /            → ProfileScreen
```

**Ochrona trasy:** `(app)/_layout.tsx` sprawdza `AsyncStorage.getItem('antynuda_onboarding_done')` przy każdym montowaniu. Jeśli flaga nie istnieje → `router.replace('/onboarding')`.

---

## 3. Ekrany aplikacji

### 🏠 HomeScreen (`app/(app)/(home)/index.tsx`)

**Cel:** Główny ekran aplikacji — losowanie aktywności z mapą pobliskich miejsc.

| Element | Opis |
|---|---|
| **WeatherBadge** | Chip z pogodą i miastem |
| **NearbyMap** | Mapa 220px z markerami aktywności (lub skeleton/banner) |
| **TimeSlider** | Horizontal scroll z opcjami czasu (5 min → Cały dzień) |
| **Przycisk CTA** | "🎲 Losuj aktywność" z animacją pulsu po 5s bezczynności |

**Stan lokalny:**

```typescript
const [selectedTime, setSelectedTime] = useState(30); // minuty
const [lastPress, setLastPress] = useState(0);         // timestamp dla pulsu
const scale = useRef(new Animated.Value(1)).current;   // animacja przycisku
```

**Hooks:**

```typescript
const { coords, loading: locLoading, permissionDenied } = useLocation();
const { mapMarkers, loading: engineLoading, rollActivity } = useActivityEngine(coords);
const insets = useSafeAreaInsets();
```

**Akcje:** Kliknięcie "Losuj" → `router.push({ pathname: '/activity', params: { minutes: String(selectedTime) } })`

---

### 🎯 ActivityScreen (`app/(app)/(home)/activity.tsx`)

**Cel:** Prezentacja aktywności, timer weryfikacyjny, system 3 poziomów weryfikacji, ProofCard.

**Parametry URL:** `minutes: string` (czas z TimeSlider)

**Stan lokalny:**

```typescript
const [activity, setActivity] = useState<Activity>(getRandomActivity);
const [showProofCard, setShowProofCard] = useState(false);
const [showBingoModal, setShowBingoModal] = useState(false);
const [showPhotoSection, setShowPhotoSection] = useState(false);
const [pendingVerification, setPendingVerification] = useState<VerificationResult | null>(null);
const [proofPhoto, setProofPhoto] = useState<string | undefined>(undefined);
const [isVerifyingGps, setIsVerifyingGps] = useState(false);
const [currentLevel, setCurrentLevel] = useState<VerificationLevel>(1);
```

**Hooks:**

```typescript
useLocation()               // GPS dla GPS-weryfikacji
useWeather(coords)           // Dane pogodowe do ProofCard
useNearbyPlace(...)          // Pobliskie miejsce dla requiresLocation
useActivityTimer(id, dur)    // Timer z AsyncStorage
useHistoryStore()            // addEntry
useBingoStore()              // markCell, checkLines, ensureCard
```

**Flow po "Zrobiłem to!":**

```
handleDone()
  → verifyLocationForActivity() [tylko gdy timerReady + requiresLocation]
  → evaluateVerification() → VerificationResult {level: 1|2|3}
  → setShowPhotoSection(true)  ← Sekcja zdjęcia dla Poziomu 3

Sekcja zdjęcia:
  [📷 Aparat]  → ImagePicker.launchCameraAsync()  → finalize(3, uri)
  [🖼 Galeria] → ImagePicker.launchImageLibraryAsync() → finalize(3, uri)
  [Pomiń →]   → finalize(pendingVerification.level, undefined)

finalize(level, photo):
  → addEntry(name, emoji, true, { verificationLevel, streakBonus, ... })
  → markCell(category, name)
  → checkLines()
  → jeśli nowe linie Bingo → showBingoModal
  → jeśli photo → showProofCard
  → else → router.back()
```

**Timer Progress Bar** (widoczny tylko gdy `durationMin > 15`):
- Kolor: `#7F77DD` (fiolet) → `#1D9E75` (teal) gdy `timerReady`
- Etykieta: "Jeszcze ~Xmin" lub "✓ Czas minął — możesz potwierdzić!"

**Przycisk "Zrobiłem to!":**
- `timerReady: false` → szary `#555555`, tekst "poziom 1"
- `timerReady: true` → zielony `#1D9E75`, tekst "poziom 2"

---

### 🔍 DiscoverScreen (`app/(app)/(discover)/index.tsx`)

**Cel:** Przeglądanie i filtrowanie aktywności, podgląd karty Bingo.

**Stan lokalny:**

```typescript
const [selectedCat, setSelectedCat] = useState<string | null>(null);
const [search, setSearch] = useState('');
const [showBingoModal, setShowBingoModal] = useState(false);
```

**Kategorie filtrowania:**

| Emoji | Label | Kategorie Activity |
|---|---|---|
| 🎨 | Kreatywne | indoor_creative, hidden_gem |
| ⚽ | Sport | outdoor_active |
| 🌿 | Na zewnątrz | outdoor_passive, outdoor_active |
| 📚 | Nauka | solo_discovery, indoor_creative |
| 💼 | Biurowe | officeWorkerFriendly: true |
| ⚡ | Do 15 min | durationMin ≤ 15 |

**Bingo Preview** → kliknięcie otwiera Modal z pełną `BingoCard`.

---

### 📋 HistoryScreen (`app/(app)/(history)/index.tsx`)

**Cel:** Lista ostatnich 20 aktywności z weryfikacją.

**Każda karta ActivityCard zawiera:**
- Emoji w kolorowym boxie 32×32
- Nazwa aktywności (numberOfLines=1)
- Meta: "Aktywność · dziś 14:32" (relative date)
- Pill statusu: "✓ Zrobione" / "⟳ Pominięte"
- Gwiazdki weryfikacji: ⭐ / ⭐⭐ / ⭐⭐⭐

**Akcje:**
- `onLongPress` → Alert "Usunąć X?" → `removeEntry(id)`
- Header button "Wyczyść" → Alert → `clearAll()`

---

### 👤 ProfileScreen (`app/(app)/(profile)/index.tsx`)

**Cel:** Statystyki użytkownika, odznaki weryfikacji, ustawienia.

**Statystyki:**

```typescript
const total = entries.length;
const completed = entries.filter(e => e.completed).length;
const streakScore = entries.filter(e => e.completed)
  .reduce((sum, e) => sum + (e.streakBonus ?? 1), 0);
const level1 = completedEntries.filter(e => (e.verificationLevel ?? 1) === 1).length;
const level2 = completedEntries.filter(e => e.verificationLevel === 2).length;
const level3 = completedEntries.filter(e => e.verificationLevel === 3).length;
```

**Sekcja "Odznaki weryfikacji":** Trzy poziome paski procentowe dla poziomów 1/2/3.

**Ustawienia:**
- 🔔 Powiadomienia (Switch — lokalny stan, bez backendu)
- 🗑️ Wyczyść historię (Alert → clearAll)
- ℹ️ Wersja: Spontan v1.0

---

### 🎉 OnboardingScreen (`app/onboarding.tsx`)

**Cel:** Jednorazowe wprowadzenie (3 slajdy, horizontal ScrollView z pagingEnabled).

**Slajdy:**

| # | Emoji | Tytuł | Opis |
|---|---|---|---|
| 1 | 🎲 | Witaj w Spontan! | Opis aplikacji |
| 2 | 📍 | Znajdziemy coś w pobliżu | Lokalizacja |
| 3 | ⏱️ | Zawsze coś do zrobienia | Czas aktywności |

**Zakończenie:** `AsyncStorage.setItem('antynuda_onboarding_done', 'true')` → `router.replace('/')`

---

## 4. Komponenty

### 🏷️ Badge (`src/components/Badge.tsx`)

```typescript
interface BadgeProps {
  type: 'purple' | 'teal' | 'amber';
  label: string;
}
```

| Typ | Tło | Tekst |
|---|---|---|
| purple | #EEEDFE | #534AB7 |
| teal | #E1F5EE | #0F6E56 |
| amber | #FAEEDA | #854F0B |

**Używany w:** nie używany bezpośrednio w żadnym ekranie (helper do przyszłych funkcji)

---

### 🌤️ WeatherBadge (`src/components/WeatherBadge.tsx`)

**Props:** brak (standalone, hook-driven)

**Działanie:**
1. Wywołuje `useLocation()` i `useWeather(coords)`
2. Fade-in animacja (opacity 0→1, 400ms) gdy `!loading`
3. Stany UI: loading (0.35 opacity), offline (☁️), permissionDenied (modal), success (emoji + temp + label + miasto)

**Modal odmowy uprawnień:**
- Wyjaśnienie dlaczego lokalizacja jest potrzebna
- Przycisk "Otwórz ustawienia" → `Linking.openSettings()`
- Przycisk "Nie teraz"

**Chip style:** `borderRadius: 20`, `backgroundColor: theme.colors.surface`

---

### ⏱️ TimeSlider (`src/components/TimeSlider.tsx`)

```typescript
interface TimeSliderProps {
  selected: number;      // minuty
  onChange: (minutes: number) => void;
}

const TIME_OPTIONS = [
  { label: '5 min', minutes: 5 },
  { label: '15 min', minutes: 15 },
  { label: '30 min', minutes: 30 },
  { label: '1 godz', minutes: 60 },
  { label: '2 godz', minutes: 120 },
  { label: 'Cały dzień', minutes: 480 },
];
```

Horizontal ScrollView z chip'ami. Aktywny chip: `backgroundColor: theme.colors.primary`.

---

### 🗺️ NearbyMap (`src/components/NearbyMap.tsx`)

```typescript
interface NearbyMapProps {
  userLocation: Coords | null;
  markers: ActivityWithPlace[];
  loading: boolean;
  permissionDenied: boolean;
}
```

**Elementy mapy:**
- `Circle` — radius 4000m wokół użytkownika (primary color, opacity 10%)
- `Marker` — lokalizacja użytkownika (biały punkt z fioletowym pierścieniem)
- `Marker` + `Callout` — każda aktywność z `nearbyPlace` (max 8)

**Callout format:** Nazwa miejsca + adres + odległość (Xm lub X.Xkm)

**Stany:**
- `loading: true` → `MapSkeleton` (shimmer animation 900ms)
- `permissionDenied: true` → `PermissionBanner` z przyciskiem "Włącz"
- Normalny → MapView z ciemnym motywem

**Ciemny styl mapy:**
```javascript
{ elementType: 'geometry', stylers: [{ color: '#1a1a2e' }] }
// + road, poi, water, transit styles
```

---

### 🎯 BingoCard (`src/components/BingoCard.tsx`)

```typescript
interface BingoCardProps {
  card: BingoCard;  // z useBingoStore
}
```

**Layout:**
- Nagłówek: "🎯 Bingo miesiąca" + nazwa miesiąca (date-fns + locale pl)
- Siatka 3×3: `BingoCellView` (animacja scale 1→1.15→1 przy zaznaczeniu)
- Progress bar: X/9 kategorii
- Badge banner gdy `badgeEarned: true`

**Styl komórki:**

| Stan | Tło | Border |
|---|---|---|
| Niezaznaczona | #1A1A2E | 0.5px #2A2A3E |
| Zaznaczona | #2D2A4E | 1px #7F77DD |
| W linii Bingo | #534AB7 | 1px #7F77DD |

**BingoMiniPreview:**
```typescript
// Props: cells: BingoCell[]
// 9 kółek 14×14px w siatce 3×3
// Filled: #7F77DD | Empty: transparent z border #2A2A3E
```

---

### 🏆 BingoCompletionModal (`src/components/BingoCompletionModal.tsx`)

```typescript
interface BingoCompletionModalProps {
  visible: boolean;
  card: BingoCard;
  newLines: string[];   // ['row0', 'col2', 'diag1', ...]
  onClose: () => void;
}
```

**Animacja:** `Animated.spring` bounce 0.6→1.0 na emoji 🏆.

**Udostępnianie:** `Share.share({ message: 'Właśnie zdobyłem odznakę Bingo w Spontan! 🏆 ...' })`

---

### 📸 ProofCard (`src/components/ProofCard/`)

#### ProofCardView (`ProofCardView.tsx`)

```typescript
interface ProofCardData {
  activity: Activity;
  userPhoto?: string;
  cityName?: string;
  weatherLabel?: string;
  selectedTime?: number;
  formattedTime?: string;
}

// Rozmiar karty: 360×640 (proporcje 9:16 Stories)
```

Używa `React.forwardRef<View, ProofCardData>` dla `captureRef`.

**Layout:**
1. `LinearGradient` (kolory z `getActivityGradient(activity)`)
2. Header: "Spontan" + data
3. Media (280px): zdjęcie lub duże emoji
4. Biały kontener: emoji + nazwa + separator + meta (miasto/czas/pogoda) + branding

#### ProofCardModal (`ProofCardModal.tsx`)

```typescript
interface ProofCardModalProps extends ProofCardData {
  visible: boolean;
  onClose: () => void;
  initialPhoto?: string;  // Pre-loaded photo (dla Level 3)
}
```

Karta skalowana do 82% (`transform: scale(0.82)`) dla podglądu na ekranie.

#### useProofCard (`useProofCard.ts`)

```typescript
function useProofCard(initialPhoto?: string): {
  cardRef: RefObject<View>;
  userPhoto: string | undefined;
  isSharing: boolean;
  takePhoto: () => Promise<void>;
  pickFromGallery: () => Promise<void>;
  shareCard: () => Promise<void>;
  reset: () => void;
}
```

**shareCard flow:**
1. `captureRef(cardRef, { format: 'png', quality: 1, result: 'tmpfile' })`
2. `MediaLibrary.saveToLibraryAsync(uri)` (opcjonalne, jeśli uprawnienia)
3. `Sharing.shareAsync(uri, { mimeType: 'image/png' })`

---

## 5. Hooks

### 📍 useLocation (`src/hooks/useLocation.ts`)

**Parametry:** brak

**Zwraca:**
```typescript
{
  coords: { latitude: number; longitude: number } | null;
  loading: boolean;
  error: string | null;
  permissionDenied: boolean;
}
```

**Logika:**
1. Sprawdza `AsyncStorage` klucz `@antynuda/location`
2. Jeśli cache ważny (< 10 min) → zwraca cached coords
3. Jeśli wygasł → `Location.requestForegroundPermissionsAsync()`
4. Jeśli odmowa → `permissionDenied: true`
5. Jeśli ok → `Location.getCurrentPositionAsync({ accuracy: Balanced })`
6. Zapisuje do AsyncStorage z timestamp

---

### 🌤️ useWeather (`src/hooks/useWeather.ts`)

**Parametry:** `coords: Coords | null`

**Zwraca:**
```typescript
{
  temp: number;
  condition: WeatherCondition;  // { emoji, label }
  cityName: string;
  loading: boolean;
  error: string | null;
  offline: boolean;
}
```

**Logika:**
1. Klucz cache: `lat.toFixed(2),lng.toFixed(2)`
2. Sprawdza `useWeatherStore.getWeather(key)` (TTL 30 min, in-memory)
3. Jeśli cache miss → fetch OpenWeatherMap API
4. `TypeError` w fetch → `offline: true`

---

### 🏪 useNearbyPlace (`src/hooks/useNearbyPlace.ts`)

**Parametry:**
```typescript
useNearbyPlace(
  searchQuery: string | undefined,
  coords: Coords | null,
  enabled: boolean
): { place: NearbyPlace | null; loading: boolean; error: string | null; hasApiKey: boolean }
```

**Logika:**
- Wywołuje `GET /nearbysearch` radius=1500m, keyword=searchQuery
- Zwraca pierwszy wynik lub `null`
- `hasApiKey: false` gdy `EXPO_PUBLIC_GOOGLE_PLACES_API_KEY` nie jest ustawiony

---

### 🎲 useActivityEngine (`src/hooks/useActivityEngine.ts`)

**Parametry:** `coords: Coords | null`

**Zwraca:**
```typescript
{
  nearbyActivities: ActivityWithPlace[];
  mapMarkers: ActivityWithPlace[];     // top 8 posortowanych po odległości
  loading: boolean;
  rollActivity: (maxMinutes?: number) => ActivityWithPlace;
}
```

**Logika:**
1. Klucz cache: `nearby_${lat.toFixed(2)}_${lng.toFixed(2)}`
2. Sprawdza `useNearbyCacheStore` (TTL 15 min)
3. Cache miss → `enrichWithNearbyPlaces(ACTIVITIES, lat, lng)`
4. `rollActivity` → `weightedRandom(filterByDuration(activities, maxMinutes))`

---

### ⏱️ useActivityTimer (`src/hooks/useActivityTimer.ts`)

**Parametry:** `activityId: string`, `durationMin: number`

**Zwraca:**
```typescript
{
  startedAt: number | null;
  elapsed: number;                // ms od startu
  timerReady: boolean;            // elapsed >= durationMin × 0.8 × 60000
  progressRatio: number;          // 0.0 → 1.0
  remainingMin: number;           // minuty do timerReady
  clear: () => Promise<void>;     // usuwa z AsyncStorage
}
```

**AsyncStorage klucz:** `timer_start_<activityId>`

**Logika:**
1. Mount → sprawdza AsyncStorage, jeśli brak → zapisuje `Date.now()`
2. `setInterval` co 10 sekund → recalculates elapsed
3. Unmount → `clearInterval`

---

## 6. Store Zustand

### 🌤️ WeatherStore (`src/store/weather-store.ts`)

**Persystencja:** In-memory (nie AsyncStorage)

```typescript
type WeatherEntry = {
  temp: number;
  weatherId: number;
  cityName: string;
  timestamp: number;
};

type WeatherStore = {
  cache: Record<string, WeatherEntry>;
  setWeather: (key: string, entry: WeatherEntry) => void;
  getWeather: (key: string) => WeatherEntry | null;  // null jeśli TTL wygasł
};
```

**TTL:** 30 minut (30 × 60 × 1000 ms)

---

### 📍 NearbyCacheStore (`src/store/nearby-cache-store.ts`)

**Persystencja:** In-memory

```typescript
type CacheEntry = { data: ActivityWithPlace[]; timestamp: number };

type NearbyCacheStore = {
  cache: Record<string, CacheEntry>;
  get: (key: string) => ActivityWithPlace[] | null;
  set: (key: string, data: ActivityWithPlace[]) => void;
};
```

**TTL:** 15 minut

**Klucz formatu:** `nearby_${lat.toFixed(2)}_${lng.toFixed(2)}`

---

### 🎯 BingoStore (`src/store/bingo-store.ts`)

**Persystencja:** AsyncStorage (`spontan_bingo`)

```typescript
interface BingoCell {
  id: string;
  category: ActivityCategory;
  emoji: string;
  label: string;
  completed: boolean;
  completedAt?: number;
  activityName?: string;
}

interface BingoCard {
  id: string;            // format: '2026-05'
  cells: BingoCell[];    // zawsze 9 elementów
  createdAt: number;
  completedLines: string[];   // ['row0', 'col1', 'diag0', ...]
  badgeEarned: boolean;
}
```

**9 stałych kategorii na karcie:**

| # | Kategoria | Emoji | Label |
|---|---|---|---|
| 0 | outdoor_active | 🏃 | Ruch |
| 1 | indoor_food | ☕ | Jedzenie |
| 2 | indoor_creative | 🎨 | Kreatywne |
| 3 | outdoor_passive | 🌿 | Natura |
| 4 | office_break | 💼 | Biurowe |
| 5 | social | 👥 | Social |
| 6 | solo_discovery | 🔍 | Odkrycie |
| 7 | hidden_gem | 💎 | Perełka |
| 8 | quick_escape | ⚡ | Szybkie |

**8 możliwych linii:**
`row0, row1, row2, col0, col1, col2, diag0 (↘), diag1 (↗)`

**Metody:**

| Metoda | Opis |
|---|---|
| `ensureCard()` | Tworzy kartę dla bieżącego miesiąca, reset jeśli nowy miesiąc |
| `markCell(category, activityName)` | Zaznacza pierwsze pasujące pole |
| `checkLines()` → `string[]` | Wykrywa nowe linie, aktualizuje `completedLines`, zwraca nowe |
| `dismissNewLines()` | Czyści `newLines` po obsłużeniu |

---

### 📚 HistoryStore (`src/store/history-store.ts`)

**Persystencja:** AsyncStorage (`antynuda_history`)

```typescript
export type HistoryEntry = {
  id: string;
  activity: string;
  emoji: string;
  timestamp: number;
  completed: boolean;
  // Weryfikacja (opcjonalne — backward compat)
  verificationLevel?: VerificationLevel;  // 1 | 2 | 3
  streakBonus?: number;                   // 1 | 2 | 3
  proofImageUri?: string;
  verifiedGps?: boolean;
  timerElapsed?: boolean;
};
```

**Max wpisów:** 20 (LIFO — najnowsze pierwsze)

**Metody:**

| Metoda | Opis |
|---|---|
| `addEntry(activity, emoji, completed?, extra?)` | Dodaje wpis z opcjonalnymi danymi weryfikacji |
| `markCompleted(id)` | Zmienia completed na true |
| `removeEntry(id)` | Usuwa wpis |
| `clearAll()` | Czyści całą historię |

---

## 7. Typy TypeScript

### `src/types/index.ts`

```typescript
// Kategorie aktywności
export type ActivityCategory =
  | 'outdoor_active'    // Sport i ruch na powietrzu
  | 'outdoor_passive'   // Spacery, obserwowanie przyrody
  | 'indoor_creative'   // Twórczość, czytanie, kultura
  | 'indoor_food'       // Gotowanie, kawiarnie, restauracje
  | 'social'            // Aktywności z innymi ludźmi
  | 'solo_discovery'    // Odkrywanie nowych miejsc solo
  | 'hidden_gem'        // Ukryte perełki miasta
  | 'office_break'      // Aktywności przyjazne biurowcom (≤30min, bez zmiany stroju)
  | 'quick_escape'      // Szybkie aktywności 5-15 minut
  | 'evening_out';      // Aktywności wieczorne

// Definicja aktywności
export type Activity = {
  id: string;                    // Unikalny ID (np. 'oa_01', 'ob_07')
  emoji: string;                 // Emoji reprezentujące aktywność
  name: string;                  // Polska nazwa aktywności
  category: ActivityCategory;    // Kategoria
  durationMin: number;           // Szacowany czas trwania w minutach
  requiresLocation?: boolean;    // Czy potrzebne jest GPS/pobliskie miejsce
  searchQuery?: string;          // Fraza dla Google Places API
  officeWorkerFriendly: boolean; // Można zrobić w stroju biurowym
  indoorOnly: boolean;           // Tylko w środku (np. pada deszcz)
};

// Pobliskie miejsce z Google Places
export type NearbyPlace = {
  name: string;
  address: string;
  rating?: number;
  lat: number;
  lng: number;
  placeId: string;
  distance: number;   // metry (Haversine)
};

// Aktywność wzbogacona o pobliskie miejsce
export type ActivityWithPlace = Activity & {
  nearbyPlace?: NearbyPlace;
};

// System weryfikacji 3-poziomowy
export type VerificationLevel = 1 | 2 | 3;

export interface VerificationResult {
  level: VerificationLevel;
  streakBonus: number;   // = level (1, 2 lub 3)
  signals: string[];     // ['completedAt', 'timerElapsed', 'GPS', 'zdjęcie']
}
```

---

## 8. Stałe i konfiguracja designu

### `src/theme.ts` — Design Tokens

#### Kolory

| Token | Wartość | Użycie |
|---|---|---|
| `primary` | `#7F77DD` | Akcenty, CTA, aktywna zakładka, bingo lines |
| `primaryDeep` | `#534AB7` | Gradient tła (ProofCard) |
| `primaryLight` | `#EEEDFE` | Badge tło (typ purple) |
| `accentTeal` | `#1D9E75` | Ukończone aktywności, Level 2 button |
| `accentTealLight` | `#E1F5EE` | Badge tło (typ teal) |
| `accentAmber` | `#EF9F27` | Punkty streak, Level 3 stars |
| `accentAmberLight` | `#FAEEDA` | Badge tło (typ amber) |
| `background` | `#111111` | Tło wszystkich ekranów |
| `surface` | `#1C1C1C` | Karty, search bar, tab bar |
| `surfaceElevated` | `#1A1A2E` | Aktywności, karty bingo, modal |
| `border` | `#2A2A2E` | Krawędzie elementów |
| `textPrimary` | `#F5F5F5` | Główny tekst |
| `textSecondary` | `#AAAAAA` | Podtytuły, meta-info |
| `textTertiary` | `#666666` | Etykiety, pomoc |
| `destructive` | `#f87171` | Akcje destruktywne (usuń, wyczyść) |

#### Spacing

| Token | Wartość |
|---|---|
| `xs` | 6px |
| `sm` | 10px |
| `md` | 16px |
| `lg` | 24px |

#### Karty

```typescript
card: {
  background: '#1A1A2E',
  border: '#2A2A3E',
  borderRadius: 12,
  borderCurve: 'continuous',  // iOS rounded corners
}
```

---

## 9. Dane aktywności

### `src/data/activities.ts`

**Liczba aktywności: 110** (10 kategorii × ~11 aktywności)

| Kategoria | Liczba | Przykłady |
|---|---|---|
| outdoor_active | 12 | Wycieczka rowerowa, Bieg w parku, Pływanie, Wspinaczka |
| outdoor_passive | 14 | Spacer po parku, Fotografowanie, Ogród botaniczny |
| indoor_creative | 14 | Rysowanie, Pisanie dziennika, Galeria sztuki, Puzzle |
| indoor_food | 10 | Gotowanie, Kawa, Lunch, Pieczenie |
| social | 10 | Zadzwoń do znajomego, Planszówki, Spontaniczne piwo |
| solo_discovery | 10 | Losowa stacja, Nocny spacer, Antykwariat |
| hidden_gem | 10 | Street art, Lokal z muzyką, Bar mleczny, Escape room |
| office_break | 10 | Stretching, Kwiaty, Ćwiczenia oddechowe, Espresso |
| quick_escape | 10 | Taniec (5 min), Zimny prysznic, Zdjęcia 5×5 |
| evening_out | 10 | Teatr, Kino, Koncert, Wine bar, Karaoke |

**Gradients per category:**

```typescript
outdoor_active / outdoor_passive / quick_escape → Teal:   ['#1D9E75', '#0A5C46']
indoor_creative / solo_discovery / evening_out  → Purple: ['#7F77DD', '#3D3699']
indoor_food / hidden_gem                        → Amber:  ['#EF9F27', '#BF7A0D']
social / office_break                           → Indigo: ['#5C6BC0', '#3949AB']
```

**Funkcje pomocnicze:**

```typescript
getRandomActivity(maxMinutes?: number): Activity
getActivityGradient(activity: Activity): readonly [string, string]
formatDuration(minutes: number): string  // "30 min", "1 godz", "Cały dzień"
```

---

## 10. Biblioteki pomocnicze

### `src/lib/api.ts`

```typescript
class ApiError extends Error {
  constructor(public readonly status: number, message: string) {}
}

async function apiFetch<T>(url: string, timeoutMs = 8000): Promise<T>
```

- **Timeout:** `AbortController` z 8s limitem (konfigurowalny)
- **AbortError** → rzuca `Error('Przekroczono limit czasu żądania')`
- **!res.ok** → rzuca `ApiError(status, message)`

---

### `src/lib/filters.ts`

```typescript
// Wzbogaca aktywności o pobliskie miejsca (Google Places API)
async function enrichWithNearbyPlaces(
  activities: Activity[],
  lat: number,
  lng: number,
  radiusMeters = 4000
): Promise<ActivityWithPlace[]>

// Ważone losowanie (3x szansa dla aktywności z nearbyPlace)
function weightedRandom(activities: ActivityWithPlace[]): ActivityWithPlace

// Filtrowanie po czasie (fallback do wszystkich jeśli brak wyników)
function filterByDuration(activities: ActivityWithPlace[], maxMinutes: number): ActivityWithPlace[]

// Top N najblizszych miejsc
function getTopNearby(activities: ActivityWithPlace[], max = 8): ActivityWithPlace[]
```

**Haversine distance:** Używana do obliczania odległości GPS w metrach.

---

### `src/lib/verificationLogic.ts`

```typescript
interface VerificationSignals {
  startedAt: number | null;
  completedAt: number;
  durationMin: number;
  proofUri?: string;
  verifiedGps?: boolean;
}

function evaluateVerification(signals: VerificationSignals): VerificationResult
```

**Logika poziomów:**

```
timerElapsed = elapsed >= durationMin × 0.8 × 60000

Level 3: timerElapsed AND (photo OR gps)  → streakBonus: 3
Level 2: timerElapsed OR photo OR gps     → streakBonus: 2
Level 1: tylko completedAt                → streakBonus: 1
```

---

### `src/lib/gpsVerification.ts`

```typescript
async function verifyLocationForActivity(
  searchQuery: string,
  radiusMeters = 500
): Promise<boolean>
```

1. `Location.getCurrentPositionAsync({ accuracy: Balanced })`
2. Google Places Nearby Search w radius 500m
3. Zwraca `true` jeśli ≥1 wynik

Wywoływana TYLKO po kliknięciu "Zrobiłem to!" — nie automatycznie.

---

### `src/utils/weather-codes.ts`

```typescript
export type WeatherCondition = { emoji: string; label: string };
export function getWeatherFromCode(id: number): WeatherCondition
```

| Zakres ID | Emoji | Label PL |
|---|---|---|
| 200-299 | ⛈️ | Burza |
| 300-399 | 🌦️ | Mżawka |
| 500-599 | 🌧️ | Deszcz |
| 600-699 | ❄️ | Śnieg |
| 700-799 | 🌫️ | Mgła |
| 800 | ☀️ | Słonecznie |
| 801 | 🌤️ | Lekkie zachmurzenie |
| 802 | ⛅️ | Częściowe zachmurzenie |
| 803+ | ☁️ | Zachmurzenie |

---

### `src/utils/format-date.ts`

```typescript
function formatRelativeDate(timestamp: number): string
// "dziś HH:MM" | "wczoraj" | "N dni temu"
```

Porównuje daty kalendarzowe (nie różnicę 24h).

---

## 11. Integracje zewnętrzne

### 🌤️ OpenWeatherMap API

| Parametr | Wartość |
|---|---|
| Endpoint | `https://api.openweathermap.org/data/2.5/weather` |
| Parametry | `lat, lon, units=metric, lang=pl` |
| Klucz | `EXPO_PUBLIC_OPENWEATHER_API_KEY` |
| Cache | 30 min (WeatherStore, in-memory) |
| Response | `{ weather: [{id}], main: {temp}, name }` |

---

### 📍 Google Places Nearby Search API

| Parametr | Wartość |
|---|---|
| Endpoint | `https://maps.googleapis.com/maps/api/place/nearbysearch/json` |
| Parametry | `location=lat,lng, radius=1500m (mapa: 4000m, GPS: 500m), keyword` |
| Klucz | `EXPO_PUBLIC_GOOGLE_PLACES_API_KEY` |
| Cache | 15 min (NearbyCacheStore, in-memory) |
| Timeout | 6s (via `apiFetch`) |
| Response | `results[0].{ name, vicinity, geometry.location, place_id, rating }` |

**Dwa różne promienie:**
- `useNearbyPlace` (activity screen): **1500m** — dla wyświetlenia informacji o miejscu
- `enrichWithNearbyPlaces` (engine): **4000m** — dla mapy i ważonego losowania
- `verifyLocationForActivity` (GPS check): **500m** — dla weryfikacji obecności

---

### 🗺️ Google Maps (react-native-maps)

| Parametr | Wartość |
|---|---|
| Provider | `PROVIDER_GOOGLE` (Android) / default (iOS) |
| Klucz | `EXPO_PUBLIC_GOOGLE_MAPS_API_KEY` |
| Plugin | `react-native-maps` w `app.json` |
| Styl | Ciemny JSON (8 reguł stylowania) |

---

### 📦 AsyncStorage — wszystkie klucze

| Klucz | Zawartość | TTL | Używany przez |
|---|---|---|---|
| `@antynuda/location` | `{ latitude, longitude, timestamp }` | 10 min | `useLocation` |
| `antynuda_onboarding_done` | `"true"` | Bezterminowo | `onboarding.tsx`, `(app)/_layout.tsx` |
| `antynuda_history` | `HistoryEntry[]` (JSON) | Bezterminowo | `useHistoryStore` (persist) |
| `spontan_bingo` | `BingoCard` (JSON) | Miesięcznie | `useBingoStore` (persist) |
| `timer_start_<activityId>` | Unix timestamp (string) | Sesja aktywności | `useActivityTimer` |

---

### 📸 expo-location

- **Uprawnienia:** `requestForegroundPermissionsAsync()`
- **Dokładność:** `Location.Accuracy.Balanced`
- **Opis (app.json):** "Spontan używa lokalizacji, aby pokazywać aktualną pogodę..."
- **Używane przez:** `useLocation`, `gpsVerification`

---

### 📷 expo-image-picker

- **Kamera:** `launchCameraAsync({ mediaTypes: ['images'], allowsEditing: true, aspect: [4,3], quality: 0.8 })`
- **Galeria:** `launchImageLibraryAsync(...)` (te same opcje)
- **Uprawnienia:** `requestCameraPermissionsAsync()` przed kamerą
- **Używane przez:** `useProofCard`, `activity.tsx` (sekcja zdjęcia dla Level 3)

---

### 🔗 expo-sharing

- **Użycie:** `Sharing.shareAsync(uri, { mimeType: 'image/png', dialogTitle: '...' })`
- **URI:** tmpfile wygenerowany przez `captureRef`
- **Używane przez:** `useProofCard.shareCard()`

---

## 12. Zmienne środowiskowe

Plik: `.env.local` (nie w repozytorium, nie commituj)

| Zmienna | Do czego służy | Gdzie używana |
|---|---|---|
| `EXPO_PUBLIC_OPENWEATHER_API_KEY` | Pobieranie pogody (OpenWeatherMap) | `src/hooks/useWeather.ts` |
| `EXPO_PUBLIC_GOOGLE_PLACES_API_KEY` | Wyszukiwanie pobliskich miejsc | `src/hooks/useNearbyPlace.ts`, `src/lib/filters.ts`, `src/lib/gpsVerification.ts` |
| `EXPO_PUBLIC_GOOGLE_MAPS_API_KEY` | Wyświetlanie mapy Google na Android | `app.json` (plugin react-native-maps) |

> **WAŻNE:** Prefiksu `EXPO_PUBLIC_` wymaga Expo do ekspozycji zmiennych po stronie klienta (Metro bundler).

---

## 13. Konfiguracja projektu

### `app.json` — Kluczowe pola

```json
{
  "expo": {
    "name": "Spontan",
    "slug": "spontan",
    "version": "1.0.0",
    "scheme": "antynuda",
    "orientation": "portrait",
    "userInterfaceStyle": "automatic",
    "ios": {
      "bundleIdentifier": "com.antynuda.app",
      "supportsTablet": true
    },
    "android": {
      "package": "com.antynuda.app",
      "softwareKeyboardLayoutMode": "resize"
    },
    "web": { "bundler": "metro" },
    "plugins": [
      "expo-router",
      ["expo-location", { "locationWhenInUsePermission": "..." }],
      "expo-sharing",
      ["react-native-maps", { "googleMapsApiKey": "EXPO_PUBLIC_GOOGLE_MAPS_API_KEY" }],
      ["expo-image-picker", { "photosPermission": "...", "cameraPermission": "..." }],
      ["expo-media-library", { "photosPermission": "...", "savePhotosPermission": "..." }]
    ],
    "experiments": { "typedRoutes": true }
  }
}
```

---

### `tsconfig.json`

```json
{
  "extends": "expo/tsconfig.base",
  "compilerOptions": {
    "strict": true,
    "paths": { "@/*": ["./*"] }
  }
}
```

**Alias:** `@/` → korzeń projektu (np. `@/src/theme` = `./src/theme`)

---

### `babel.config.js`

```javascript
module.exports = function (api) {
  api.cache(true);
  return { presets: ['babel-preset-expo'] };
};
```

**Bez pluginów** (react-native-reanimated usunięty — używamy wbudowanego `Animated`)

---

### `metro.config.js`

```javascript
const { getDefaultConfig } = require('expo/metro-config');
const config = getDefaultConfig(__dirname);
module.exports = config;
```

Wymagany dla expo-router — umożliwia rozwiązanie `EXPO_ROUTER_APP_ROOT`.

---

## 14. Funkcje biznesowe

### ✅ Zaimplementowane

| Funkcja | Opis | Pliki |
|---|---|---|
| **Losowanie aktywności** | 110 aktywności, filtrowanie po czasie + ważone losowanie (3x dla miejsc w pobliżu) | `activity.tsx`, `useActivityEngine`, `filters.ts` |
| **Pobliskie miejsca (Places API)** | Enrichment aktywności o pobliskie miejsca, cache 15 min | `filters.ts`, `useActivityEngine`, `useNearbyPlace` |
| **Mapa** | react-native-maps z ciemnym stylem, Circle 4km, markery aktywności | `NearbyMap.tsx` |
| **Pogoda real-time** | OpenWeatherMap, jednostki metryczne, polska lokalizacja, cache 30 min | `useWeather`, `WeatherBadge` |
| **Timer aktywności** | AsyncStorage, aktualizacja co 10s, timerReady = 80% czasu aktywności | `useActivityTimer` |
| **System weryfikacji** | 3 poziomy: kliknięcie / timer+GPS / + zdjęcie, streakBonus 1-3 | `verificationLogic.ts`, `activity.tsx` |
| **GPS weryfikacja** | Places API 500m check przy kliknięciu "Zrobiłem to!" | `gpsVerification.ts` |
| **Historia** | 20 ostatnich wpisów, AsyncStorage persist, weryfikacja stars | `history-store.ts`, `history/index.tsx` |
| **Statystyki** | Total, ukończone, punkty (suma streakBonuses), rozkład poziomów | `profile/index.tsx` |
| **Bingo miesięczne** | Karta 3×3, 8 linii (rzędy + kolumny + przekątne), reset co miesiąc | `bingo-store.ts`, `BingoCard.tsx` |
| **Proof Card** | Karta 360×640 z gradientem, captureRef → PNG → Sharing | `ProofCard/`, `useProofCard.ts` |
| **Onboarding** | 3 slajdy, jednorazowy, AsyncStorage flag | `onboarding.tsx` |
| **Haptyki** | `ImpactFeedbackStyle.Medium` na iOS przy losowaniu | `activity.tsx`, `home/index.tsx` |
| **Animacje** | Pulse przycisku, fade-in pogody, slide-up karty, scale bingo cell, bounce 🏆 | Różne pliki |

---

## 15. Znane problemy i ograniczenia

### ⚠️ Nie działa w Expo Go

| Funkcja | Powód | Rozwiązanie |
|---|---|---|
| `react-native-view-shot` (ProofCard) | Wymaga native build | `npx expo run:ios` / `npx expo run:android` |
| Google Maps (PROVIDER_GOOGLE) na iOS | Wymaga klucza w natywnym projekcie | `expo prebuild` + EAS build |
| `expo-haptics` na Android | Częściowe wsparcie w Expo Go | Działa po native build |

### 🐛 Znane problemy

1. **`zustand` install wymaga `--legacy-peer-deps`** — konflikt peer dependency z `react-dom@19.2.6` w transitive deps expo-router
2. **`babel-preset-expo` hoisting** — czasem nie jest hoistowane do top-level `node_modules`; fix: `npm install babel-preset-expo`
3. **Typed routes** — trasa `/onboarding` nie jest w wygenerowanych typach do czasu `expo start --clear`; workaround: `router.replace('/onboarding' as never)`
4. **Notifications toggle (Profil)** — UI istnieje, ale faktyczne powiadomienia push nie są zaimplementowane
5. **ProofCard scaling** — Transform `scale: 0.82` z negatywnym translateX/Y może mieć różne zachowanie na różnych urządzeniach
6. **Timer dla quick_escape** — Timer jest ukryty gdy `durationMin ≤ 15`, ale zegar nadal działa w tle

### 🔧 Tymczasowe rozwiązania

- `router.replace('/onboarding' as never)` — cast dla typed routes
- `width: X as unknown as number` — obejście TypeScript dla `width: '48%'` w style object z typem `object`

---

## 16. Roadmap — niezaimplementowane funkcje

| Funkcja | Opis | Wymagania |
|---|---|---|
| **Push Notifications** | Przypomnienia dzienne "Czy masz dziś czas na aktywność?" | `expo-notifications`, backend lub EAS Notifications |
| **Link-invite challenge** | Zaproś znajomego na wspólną aktywność linkiem | Firebase Dynamic Links |
| **Streak grupowy** | Wspólny streak z przyjaciółmi | Firebase Realtime DB |
| **Weekly challenge** | Tygodniowe wyzwanie z reward | Backend |
| **Proof Card reactions** | Polubienia/reakcje na udostępnione karty | Firebase + social graph |
| **Seasonal events** | Specjalne aktywności na święta/pory roku | CMS lub statyczne daty |
| **Leaderboard** | Ranking lokalny/globalny według punktów | Firebase |
| **Activity rating** | Oceń aktywność 1-5 ⭐ po ukończeniu | Lokalny store |
| **Filtry pogodowe** | Filtruj aktywności wg aktualnej pogody (outdoor vs indoor przy deszczu) | Integracja useWeather + ACTIVITIES |
| **TimeSlider → aktywność** | Połączenie wybranego czasu z filtrowaniem aktywności w useActivityEngine | Minor refactor |
| **Suwak czasu na ekranie aktywności** | Możliwość zmiany czasu bez powrotu | Dodatkowy state |

---

## 17. Instrukcja uruchomienia

### Wymagania wstępne

```bash
node --version    # >= 20.x
npm --version     # >= 10.x
npx expo --version  # >= 55.x
```

### Instalacja

```bash
# 1. Klonuj repozytorium
git clone <repo-url>
cd AntyNuda

# 2. Zainstaluj zależności
npm install --legacy-peer-deps

# 3. Jeśli babel-preset-expo nie jest dostępny (hoisting bug)
npm install babel-preset-expo

# 4. Skopiuj i uzupełnij zmienne środowiskowe
cp .env.local.example .env.local
# Następnie edytuj .env.local i wpisz klucze API
```

### Konfiguracja `.env.local`

```bash
EXPO_PUBLIC_OPENWEATHER_API_KEY=<klucz_z_openweathermap.org>
EXPO_PUBLIC_GOOGLE_PLACES_API_KEY=<klucz_z_console.cloud.google.com>
EXPO_PUBLIC_GOOGLE_MAPS_API_KEY=<klucz_z_console.cloud.google.com>
```

> **Google Cloud:** Włącz "Places API (New)" i "Maps SDK for Android/iOS" w projekcie.

### Komendy developerskie

```bash
# Uruchomienie w Expo Go (większość funkcji)
npx expo start --clear

# Po wprowadzeniu zmian natywnych (rebuild natywny)
npx expo start --clear

# Tylko Android (Expo Go)
npx expo start --android

# Tylko iOS (Expo Go)
npx expo start --ios

# TypeScript check
npx tsc --noEmit
```

### Komendy buildów (EAS)

```bash
# Zainstaluj EAS CLI
npm install -g eas-cli

# Zaloguj się do Expo
eas login

# Konfiguracja EAS (pierwsza razu)
eas build:configure

# Build development client (iOS + Android)
eas build --profile development

# Build preview (APK/IPA do testów)
eas build --profile preview --platform android
eas build --profile preview --platform ios

# Build produkcyjny
eas build --profile production

# Submit do App Store / Play Store
eas submit --platform ios
eas submit --platform android
```

### Szybka weryfikacja instalacji

```bash
# 1. Sprawdź że TypeScript jest clean
npx tsc --noEmit && echo "✅ TypeScript OK"

# 2. Uruchom Metro
npx expo start --clear

# 3. Sprawdź bundler
curl http://localhost:8081/status
# Oczekiwany wynik: packager-status:running
```

---

*Dokumentacja wygenerowana automatycznie na podstawie analizy kodu projektu Spontan.*  
*Liczba przeanalizowanych plików: 40 plików TypeScript/TSX + 6 plików konfiguracyjnych*
