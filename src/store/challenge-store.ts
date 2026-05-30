import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

const MAX_CHALLENGES = 10;
const EXPIRES_IN_MS = 48 * 60 * 60 * 1000;

export interface Challenge {
  id: string;
  activityId: string;
  challengerName: string;
  createdAt: number;
  expiresAt: number;
  accepted: boolean;
  completedAt?: number;
}

interface ChallengeStore {
  challenges: Challenge[];
  pendingChallenge: Challenge | null;
  setPendingChallenge: (c: Challenge | null) => void;
  addChallenge: (c: Omit<Challenge, 'createdAt' | 'expiresAt'> & { expiresAt?: number }) => void;
  acceptChallenge: (id: string) => void;
  completeChallenge: (id: string) => void;
  getActiveChallenge: () => Challenge | null;
  clearExpired: () => void;
}

function generateId(): string {
  return Math.random().toString(36).substr(2, 9);
}

export const useChallengeStore = create<ChallengeStore>()(
  persist(
    (set, get) => ({
      challenges: [],
      pendingChallenge: null,

      setPendingChallenge: (c) => set({ pendingChallenge: c }),

      addChallenge: (data) => {
        const now = Date.now();
        const challenge: Challenge = {
          id: data.id || generateId(),
          activityId: data.activityId,
          challengerName: data.challengerName,
          accepted: data.accepted,
          completedAt: data.completedAt,
          createdAt: now,
          expiresAt: data.expiresAt ?? now + EXPIRES_IN_MS,
        };
        set((s) => {
          const updated = [challenge, ...s.challenges]
            .filter((c) => c.expiresAt > now)
            .slice(0, MAX_CHALLENGES);
          return { challenges: updated };
        });
      },

      acceptChallenge: (id) =>
        set((s) => ({
          challenges: s.challenges.map((c) =>
            c.id === id ? { ...c, accepted: true } : c
          ),
        })),

      completeChallenge: (id) =>
        set((s) => ({
          challenges: s.challenges.map((c) =>
            c.id === id ? { ...c, completedAt: Date.now() } : c
          ),
        })),

      getActiveChallenge: () => {
        const now = Date.now();
        return (
          get().challenges.find((c) => !c.accepted && c.expiresAt > now) ?? null
        );
      },

      clearExpired: () => {
        const now = Date.now();
        set((s) => ({
          challenges: s.challenges.filter((c) => c.expiresAt > now),
        }));
      },
    }),
    {
      name: 'spontan_challenges',
      storage: createJSONStorage(() => AsyncStorage),
    }
  )
);

export { generateId };
