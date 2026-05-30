import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { useDailySessionStore } from '@/src/store/daily-session-store';
import type { TransactionReason, WalletTransaction } from '@/src/types';

const REROLL_COST = 5;
const STORAGE_KEY = 'spontan_wallet';

interface WalletStore {
  points: number;
  transactions: WalletTransaction[];
  addPoints: (amount: number, reason: TransactionReason, description: string) => void;
  spendPoints: (amount: number, reason: TransactionReason, description: string) => boolean;
  canAfford: (amount: number) => boolean;
  purchaseReroll: () => boolean;
  awardActivityPoints: (flags: { hasPhoto: boolean; hasShare: boolean; hasChallenge: boolean }) => number;
  awardBonusActivity: () => void;
}

function makeTxn(amount: number, reason: TransactionReason, description: string): WalletTransaction {
  return {
    id: `txn_${Date.now()}_${Math.random().toString(36).substr(2, 6)}`,
    amount,
    reason,
    description,
    timestamp: Date.now(),
  };
}

function save(points: number, transactions: WalletTransaction[]): void {
  void AsyncStorage.setItem(STORAGE_KEY, JSON.stringify({ points, transactions }));
}

export const useWalletStore = create<WalletStore>((set, get) => ({
  points: 0,
  transactions: [],

  addPoints: (amount, reason, description) => {
    const txn = makeTxn(amount, reason, description);
    const newPoints = get().points + amount;
    const newTxns = [txn, ...get().transactions].slice(0, 100);
    set({ points: newPoints, transactions: newTxns });
    save(newPoints, newTxns);
  },

  spendPoints: (amount, reason, description) => {
    if (get().points < amount) return false;
    const txn = makeTxn(-amount, reason, description);
    const newPoints = get().points - amount;
    const newTxns = [txn, ...get().transactions].slice(0, 100);
    set({ points: newPoints, transactions: newTxns });
    save(newPoints, newTxns);
    return true;
  },

  canAfford: (amount) => get().points >= amount,

  awardActivityPoints: (flags) => {
    const { addPoints } = get();
    let total = 0;
    addPoints(10, 'activity_complete', 'Wykonanie aktywności'); total += 10;
    if (flags.hasPhoto) { addPoints(5, 'activity_photo', 'Zdjęcie do aktywności'); total += 5; }
    if (flags.hasShare) { addPoints(5, 'activity_share', 'Udostępnienie na Stories'); total += 5; }
    if (flags.hasChallenge) { addPoints(10, 'activity_challenge', 'Zaproszenie do wyzwania'); total += 10; }
    return total;
  },

  awardBonusActivity: () => {
    get().addPoints(3, 'bonus_activity', 'Aktywność bonusowa');
  },

  purchaseReroll: () => {
    if (!get().canAfford(REROLL_COST)) return false;
    const success = get().spendPoints(REROLL_COST, 'reroll_purchase', 'Dodatkowe losowanie');
    if (success) {
      useDailySessionStore.getState().addBonusReroll();
    }
    return success;
  },
}));

// Hydrate from AsyncStorage on module load
AsyncStorage.getItem(STORAGE_KEY).then((raw) => {
  if (!raw) return;
  try {
    const data = JSON.parse(raw) as { points: number; transactions: WalletTransaction[] };
    useWalletStore.setState({ points: data.points, transactions: data.transactions });
  } catch {
    // ignore corrupted data
  }
});
