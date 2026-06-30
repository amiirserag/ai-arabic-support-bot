export type LoyaltyTier = 'player' | 'high_roller' | 'legend';

export interface Member {
  id: string;
  phone: string | null;
  email: string | null;
  full_name: string;
  avatar_url: string | null;
  member_number: string;
  tier: LoyaltyTier;
  total_points: number;
  total_spend: number;
  arcade_credits: number;
  visit_count: number;
  referral_code: string;
  referred_by: string | null;
  is_staff: boolean;
  is_owner: boolean;
  birthday: string | null;
  favourite_games: string[];
  member_since: string;
  last_visit: string | null;
}

export type RewardCategory = 'arcade' | 'food' | 'vip' | 'events' | 'merchandise';
export type RewardStatus = 'available' | 'locked' | 'redeemed';

export interface Reward {
  id: string;
  title: string;
  description: string;
  category: RewardCategory;
  points_cost: number;
  tier_required: LoyaltyTier;
  image_url: string | null;
  expires_at: string | null;
  is_active: boolean;
  redemption_count: number;
}

export interface MemberReward {
  id: string;
  member_id: string;
  reward_id: string;
  status: RewardStatus;
  redeemed_at: string | null;
  reward: Reward;
}

export type EventCategory = 'sports' | 'music' | 'tournament' | 'vip' | 'special';

export interface Event {
  id: string;
  title: string;
  description: string;
  category: EventCategory;
  starts_at: string;
  ends_at: string;
  image_url: string | null;
  venue_area: string;
  is_featured: boolean;
  capacity: number | null;
  attendee_count: number;
  ticket_price: number | null;
}

export type SportLeague = 'premier_league' | 'champions_league' | 'la_liga' | 'serie_a' | 'ufc' | 'formula1' | 'nba' | 'other';

export interface SportMatch {
  id: string;
  league: SportLeague;
  home_team: string;
  away_team: string;
  home_score: number | null;
  away_score: number | null;
  kickoff_at: string;
  status: 'upcoming' | 'live' | 'finished';
  venue_showing: boolean;
  screen_number: number | null;
}

export interface ArcadeGame {
  id: string;
  name: string;
  description: string;
  image_url: string | null;
  credits_per_play: number;
  category: string;
  is_available: boolean;
}

export interface Leaderboard {
  rank: number;
  member_id: string;
  member_name: string;
  member_number: string;
  score: number;
  tier: LoyaltyTier;
}

export interface Transaction {
  id: string;
  member_id: string;
  amount: number;
  points_earned: number;
  description: string;
  created_at: string;
  staff_id: string | null;
}

export interface Notification {
  id: string;
  member_id: string;
  title: string;
  body: string;
  type: 'welcome' | 'reward' | 'event' | 'sports' | 'tier_upgrade' | 'expiry' | 'promotion';
  is_read: boolean;
  created_at: string;
  action_url: string | null;
}

export interface StaffAction {
  memberId: string;
  action: 'add_spend' | 'redeem_reward' | 'issue_credits' | 'upgrade_tier';
  amount?: number;
  rewardId?: string;
  credits?: number;
}
