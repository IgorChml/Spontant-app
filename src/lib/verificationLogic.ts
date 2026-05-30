import type { VerificationResult } from '@/src/types';

interface VerificationSignals {
  startedAt: number | null;
  completedAt: number;
  durationMin: number;
  proofUri?: string;
  verifiedGps?: boolean;
}

export function evaluateVerification({
  startedAt,
  completedAt,
  durationMin,
  proofUri,
  verifiedGps,
}: VerificationSignals): VerificationResult {
  const elapsed = startedAt ? completedAt - startedAt : 0;
  const minDurationMs = durationMin * 60_000 * 0.8;
  const timerElapsed = elapsed >= minDurationMs;
  const hasPhoto = proofUri != null;
  const hasGps = verifiedGps === true;

  if (timerElapsed && (hasPhoto || hasGps)) {
    return {
      level: 3,
      streakBonus: 3,
      signals: [
        'completedAt',
        'timerElapsed',
        ...(hasGps ? ['GPS'] : []),
        ...(hasPhoto ? ['zdjęcie'] : []),
      ],
    };
  }
  if (timerElapsed || hasPhoto || hasGps) {
    return {
      level: 2,
      streakBonus: 2,
      signals: [
        'completedAt',
        ...(timerElapsed ? ['timerElapsed'] : []),
        ...(hasGps ? ['GPS'] : []),
        ...(hasPhoto ? ['zdjęcie'] : []),
      ],
    };
  }
  return { level: 1, streakBonus: 1, signals: ['completedAt'] };
}
