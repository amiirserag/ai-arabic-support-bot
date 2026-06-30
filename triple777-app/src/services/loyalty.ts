import { LoyaltyTier } from '../types';

export const TIER_THRESHOLDS = {
  player: 0,
  high_roller: 1500,
  legend: 5000,
} as const;

export const TIER_COLORS = {
  player: '#9494B8',
  high_roller: '#FF2D6B',
  legend: '#FFD700',
} as const;

export const TIER_LABELS = {
  player: 'Player',
  high_roller: 'High Roller',
  legend: 'Legend',
} as const;

export const POINTS_PER_AED = 1;

export function getTierFromSpend(spend: number): LoyaltyTier {
  if (spend >= TIER_THRESHOLDS.legend) return 'legend';
  if (spend >= TIER_THRESHOLDS.high_roller) return 'high_roller';
  return 'player';
}

export function getNextTierThreshold(tier: LoyaltyTier): number | null {
  if (tier === 'player') return TIER_THRESHOLDS.high_roller;
  if (tier === 'high_roller') return TIER_THRESHOLDS.legend;
  return null;
}

export function getProgressToNextTier(spend: number, tier: LoyaltyTier): number {
  const nextThreshold = getNextTierThreshold(tier);
  if (!nextThreshold) return 1;

  const currentThreshold = TIER_THRESHOLDS[tier];
  const progress = (spend - currentThreshold) / (nextThreshold - currentThreshold);
  return Math.min(Math.max(progress, 0), 1);
}

export function getSpendToNextTier(spend: number, tier: LoyaltyTier): number | null {
  const nextThreshold = getNextTierThreshold(tier);
  if (!nextThreshold) return null;
  return Math.max(nextThreshold - spend, 0);
}

export function formatPoints(points: number): string {
  return points.toLocaleString('en-AE');
}

export function formatSpend(amount: number): string {
  return `AED ${amount.toLocaleString('en-AE', { minimumFractionDigits: 0 })}`;
}

export function generateMemberNumber(): string {
  const prefix = 'T777';
  const random = Math.floor(Math.random() * 900000) + 100000;
  return `${prefix}${random}`;
}

export function generateReferralCode(memberNumber: string): string {
  return memberNumber.replace('T777', 'REF');
}

// Bonus multiplier campaigns
export const BONUS_CAMPAIGNS = [
  { name: '2x Tuesdays', multiplier: 2, condition: 'tuesday' },
  { name: 'Sports Finals', multiplier: 3, condition: 'sports_final' },
  { name: 'Birthday Week', multiplier: 2, condition: 'birthday_week' },
  { name: 'Referral Bonus', multiplier: 1, points: 500, condition: 'referral' },
] as const;

export function calculatePointsWithBonus(
  amount: number,
  multiplier: number = 1,
  bonusPoints: number = 0
): number {
  return Math.floor(amount * POINTS_PER_AED * multiplier) + bonusPoints;
}
