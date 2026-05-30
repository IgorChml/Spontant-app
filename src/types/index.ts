export type ActivityCategory =
  | 'outdoor_active'
  | 'outdoor_passive'
  | 'indoor_creative'
  | 'indoor_food'
  | 'social'
  | 'solo_discovery'
  | 'hidden_gem'
  | 'office_break'
  | 'quick_escape'
  | 'evening_out';

export type Activity = {
  id: string;
  emoji: string;
  name: string;
  category: ActivityCategory;
  durationMin: number;
  requiresLocation?: boolean;
  searchQuery?: string;
  officeWorkerFriendly: boolean;
  indoorOnly: boolean;
};

export type NearbyPlace = {
  name: string;
  address: string;
  rating?: number;
  lat: number;
  lng: number;
  placeId: string;
  distance: number;
};

export type ActivityWithPlace = Activity & {
  nearbyPlace?: NearbyPlace;
};

export type VerificationLevel = 1 | 2 | 3;

export interface VerificationResult {
  level: VerificationLevel;
  streakBonus: number;
  signals: string[];
}

// --- System nagród Bingo ---

export interface BingoBadge {
  id: string;
  type: 'line' | 'full_card';
  cardId: string;
  lineId?: string;
  earnedAt: number;
  pointsAwarded: number;
}

// --- Wallet ---

export type TransactionReason =
  | 'bingo_line'
  | 'bingo_full_card'
  | 'reroll_purchase'
  | 'activity_complete'
  | 'activity_photo'
  | 'activity_share'
  | 'activity_challenge'
  | 'bonus_activity';

export type TrophySource = 'bingo' | 'achievement';

export interface Trophy {
  id: string;
  source: TrophySource;
  title: string;
  description: string;
  emoji: string;
  earned: boolean;
  earnedAt?: number;
  pointsAwarded: number;
  monthLabel?: string;
  bingoType?: 'line' | 'full_card';
}

export type AchievementCategory =
  | 'streak'
  | 'total'
  | 'bingo'
  | 'outdoor'
  | 'creative'
  | 'quick'
  | 'ruch';

export interface Achievement {
  id: string;
  category: AchievementCategory;
  title: string;
  description: string;
  emoji: string;
  threshold: number;
  earned: boolean;
  earnedAt?: number;
  pointsAwarded: number;
}

export interface WalletTransaction {
  id: string;
  amount: number;
  reason: TransactionReason;
  description: string;
  timestamp: number;
}

export type DailySessionStatus =
  | 'idle'
  | 'active'
  | 'completed'
  | 'skipped';

export interface DailySession {
  date: string;
  status: DailySessionStatus;
  seenActivityIds: string[];
  currentIndex: number;
  rerollsLeft: number;
  completedActivityId: string | null;
  completedAt: number | null;
  verificationLevel: 1 | 2 | 3 | null;
}
