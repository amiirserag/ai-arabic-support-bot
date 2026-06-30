-- Triple777 Super App — Initial Schema
-- Run this in your Supabase SQL editor or via the CLI

-- ============================================================
-- EXTENSIONS
-- ============================================================
create extension if not exists "uuid-ossp";
create extension if not exists pg_trgm;  -- for fuzzy name search

-- ============================================================
-- ENUMS
-- ============================================================
create type loyalty_tier as enum ('player', 'high_roller', 'legend');
create type reward_category as enum ('arcade', 'food', 'vip', 'events', 'merchandise');
create type reward_status as enum ('available', 'locked', 'redeemed');
create type event_category as enum ('sports', 'music', 'tournament', 'vip', 'special');
create type sport_league as enum (
  'premier_league', 'champions_league', 'la_liga', 'serie_a',
  'ufc', 'formula1', 'nba', 'other'
);
create type match_status as enum ('upcoming', 'live', 'finished');
create type notification_type as enum (
  'welcome', 'reward', 'event', 'sports',
  'tier_upgrade', 'expiry', 'promotion'
);

-- ============================================================
-- MEMBERS
-- ============================================================
create table members (
  id              uuid primary key default uuid_generate_v4(),
  phone           text unique,
  email           text unique,
  full_name       text not null default 'New Member',
  avatar_url      text,
  member_number   text unique not null default ('T777' || lpad(floor(random() * 900000 + 100000)::text, 6, '0')),
  tier            loyalty_tier not null default 'player',
  total_points    integer not null default 0 check (total_points >= 0),
  total_spend     numeric(10, 2) not null default 0 check (total_spend >= 0),
  arcade_credits  integer not null default 0 check (arcade_credits >= 0),
  visit_count     integer not null default 0,
  referral_code   text unique not null default ('REF' || lpad(floor(random() * 900000 + 100000)::text, 6, '0')),
  referred_by     uuid references members(id),
  is_staff        boolean not null default false,
  is_owner        boolean not null default false,
  birthday        date,
  favourite_games text[] default '{}',
  push_token      text,
  member_since    timestamptz not null default now(),
  last_visit      timestamptz,
  created_at      timestamptz not null default now(),
  updated_at      timestamptz not null default now()
);

-- Index for staff lookups
create index idx_members_phone on members(phone);
create index idx_members_member_number on members(member_number);
create index idx_members_tier on members(tier);
create index idx_members_name_trgm on members using gin(full_name gin_trgm_ops);

-- ============================================================
-- REWARDS
-- ============================================================
create table rewards (
  id                  uuid primary key default uuid_generate_v4(),
  title               text not null,
  description         text not null,
  category            reward_category not null,
  points_cost         integer not null check (points_cost > 0),
  tier_required       loyalty_tier not null default 'player',
  image_url           text,
  expires_at          timestamptz,
  is_active           boolean not null default true,
  redemption_count    integer not null default 0,
  max_redemptions     integer,
  created_at          timestamptz not null default now()
);

create index idx_rewards_active on rewards(is_active) where is_active = true;
create index idx_rewards_tier on rewards(tier_required);

-- Member↔Reward redemptions
create table member_rewards (
  id            uuid primary key default uuid_generate_v4(),
  member_id     uuid not null references members(id) on delete cascade,
  reward_id     uuid not null references rewards(id),
  status        reward_status not null default 'available',
  redeemed_at   timestamptz,
  redeemed_by   uuid references members(id), -- staff member who confirmed
  created_at    timestamptz not null default now()
);

create index idx_member_rewards_member on member_rewards(member_id);
create index idx_member_rewards_status on member_rewards(status);

-- ============================================================
-- EVENTS
-- ============================================================
create table events (
  id              uuid primary key default uuid_generate_v4(),
  title           text not null,
  description     text not null,
  category        event_category not null,
  starts_at       timestamptz not null,
  ends_at         timestamptz not null,
  image_url       text,
  venue_area      text not null,
  is_featured     boolean not null default false,
  capacity        integer,
  attendee_count  integer not null default 0,
  ticket_price    numeric(8, 2),
  is_published    boolean not null default false,
  created_by      uuid references members(id),
  created_at      timestamptz not null default now(),
  updated_at      timestamptz not null default now(),
  check (ends_at > starts_at)
);

create index idx_events_starts_at on events(starts_at);
create index idx_events_featured on events(is_featured) where is_featured = true;

-- Member event saves (calendar)
create table member_event_saves (
  member_id   uuid not null references members(id) on delete cascade,
  event_id    uuid not null references events(id) on delete cascade,
  saved_at    timestamptz not null default now(),
  primary key (member_id, event_id)
);

-- ============================================================
-- SPORTS MATCHES
-- ============================================================
create table sport_matches (
  id              uuid primary key default uuid_generate_v4(),
  league          sport_league not null,
  home_team       text not null,
  away_team       text not null,
  home_score      integer,
  away_score      integer,
  kickoff_at      timestamptz not null,
  status          match_status not null default 'upcoming',
  venue_showing   boolean not null default false,
  screen_number   integer,
  created_at      timestamptz not null default now(),
  updated_at      timestamptz not null default now()
);

create index idx_matches_kickoff on sport_matches(kickoff_at);
create index idx_matches_status on sport_matches(status);

-- Member favourite teams / match reminders
create table member_match_reminders (
  member_id   uuid not null references members(id) on delete cascade,
  match_id    uuid not null references sport_matches(id) on delete cascade,
  reminded_at timestamptz,
  primary key (member_id, match_id)
);

-- ============================================================
-- TRANSACTIONS (spend + point history)
-- ============================================================
create table transactions (
  id              uuid primary key default uuid_generate_v4(),
  member_id       uuid not null references members(id) on delete cascade,
  amount          numeric(10, 2) not null default 0,
  points_earned   integer not null default 0,
  points_multiplier numeric(4,2) not null default 1.0,
  description     text not null,
  reference_type  text,   -- 'pos', 'manual', 'referral', 'birthday_bonus'
  reference_id    text,   -- external POS transaction ID
  staff_id        uuid references members(id),
  created_at      timestamptz not null default now()
);

create index idx_transactions_member on transactions(member_id);
create index idx_transactions_created on transactions(created_at desc);

-- ============================================================
-- CHECK-INS
-- ============================================================
create table member_checkins (
  id              uuid primary key default uuid_generate_v4(),
  member_id       uuid not null references members(id) on delete cascade,
  checked_in_at   timestamptz not null default now(),
  staff_id        uuid references members(id),
  event_id        uuid references events(id)
);

create index idx_checkins_member on member_checkins(member_id);
create index idx_checkins_date on member_checkins(checked_in_at desc);

-- ============================================================
-- ARCADE LEADERBOARD
-- ============================================================
create table arcade_scores (
  id          uuid primary key default uuid_generate_v4(),
  member_id   uuid not null references members(id) on delete cascade,
  game_name   text not null,
  score       integer not null,
  month_year  text not null,  -- 'YYYY-MM' for monthly leaderboard
  created_at  timestamptz not null default now()
);

create index idx_arcade_scores_month on arcade_scores(month_year, score desc);
create index idx_arcade_scores_member on arcade_scores(member_id);

-- ============================================================
-- NOTIFICATIONS
-- ============================================================
create table notifications (
  id          uuid primary key default uuid_generate_v4(),
  member_id   uuid not null references members(id) on delete cascade,
  title       text not null,
  body        text not null,
  type        notification_type not null,
  is_read     boolean not null default false,
  action_url  text,
  created_at  timestamptz not null default now()
);

create index idx_notifications_member on notifications(member_id, is_read, created_at desc);

-- ============================================================
-- PUSH NOTIFICATION CAMPAIGNS
-- ============================================================
create table push_campaigns (
  id              uuid primary key default uuid_generate_v4(),
  title           text not null,
  body            text not null,
  target_tier     loyalty_tier,         -- null = all tiers
  scheduled_at    timestamptz,
  sent_at         timestamptz,
  sent_count      integer default 0,
  open_count      integer default 0,
  created_by      uuid references members(id),
  created_at      timestamptz not null default now()
);

-- ============================================================
-- STAFF AUDIT LOG
-- ============================================================
create table staff_actions (
  id          uuid primary key default uuid_generate_v4(),
  staff_id    uuid not null references members(id),
  member_id   uuid references members(id),
  action      text not null,
  details     jsonb,
  created_at  timestamptz not null default now()
);

create index idx_staff_actions_staff on staff_actions(staff_id, created_at desc);

-- ============================================================
-- ROW LEVEL SECURITY
-- ============================================================
alter table members enable row level security;
alter table transactions enable row level security;
alter table member_rewards enable row level security;
alter table notifications enable row level security;
alter table member_checkins enable row level security;

-- Members can only read/write their own data
create policy "members_self_select"
  on members for select
  using (auth.uid() = id);

create policy "members_self_update"
  on members for update
  using (auth.uid() = id);

-- Staff can read all members (is_staff or is_owner)
create policy "staff_read_all_members"
  on members for select
  using (
    exists (
      select 1 from members m
      where m.id = auth.uid()
        and (m.is_staff or m.is_owner)
    )
  );

-- Transactions: members see their own
create policy "transactions_self"
  on transactions for select
  using (auth.uid() = member_id);

-- Rewards: members see their own
create policy "member_rewards_self"
  on member_rewards for select
  using (auth.uid() = member_id);

-- Notifications: members see their own
create policy "notifications_self"
  on notifications for select
  using (auth.uid() = member_id);

create policy "notifications_self_update"
  on notifications for update
  using (auth.uid() = member_id);

-- Public: events and matches are readable by anyone
alter table events enable row level security;
create policy "events_public_read" on events for select using (is_published = true);

alter table sport_matches enable row level security;
create policy "matches_public_read" on sport_matches for select using (true);

alter table rewards enable row level security;
create policy "rewards_public_read" on rewards for select using (is_active = true);

-- ============================================================
-- FUNCTIONS & TRIGGERS
-- ============================================================

-- Auto-update tier based on total_spend
create or replace function update_member_tier()
returns trigger language plpgsql as $$
begin
  if NEW.total_spend >= 5000 then
    NEW.tier := 'legend';
  elsif NEW.total_spend >= 1500 then
    NEW.tier := 'high_roller';
  else
    NEW.tier := 'player';
  end if;
  NEW.updated_at := now();
  return NEW;
end;
$$;

create trigger trg_update_tier
  before update of total_spend on members
  for each row execute function update_member_tier();

-- Function: add_member_spend (called from staff app)
create or replace function add_member_spend(
  p_member_id  uuid,
  p_amount     numeric,
  p_staff_id   uuid default null,
  p_description text default 'Venue spend',
  p_multiplier numeric default 1.0
)
returns void language plpgsql security definer as $$
declare
  v_points integer;
begin
  v_points := floor(p_amount * p_multiplier)::integer;

  -- Record transaction
  insert into transactions (member_id, amount, points_earned, points_multiplier, description, staff_id)
  values (p_member_id, p_amount, v_points, p_multiplier, p_description, p_staff_id);

  -- Update member totals
  update members
  set
    total_spend = total_spend + p_amount,
    total_points = total_points + v_points,
    last_visit = now(),
    visit_count = visit_count + 1
  where id = p_member_id;

  -- Log staff action
  if p_staff_id is not null then
    insert into staff_actions (staff_id, member_id, action, details)
    values (p_staff_id, p_member_id, 'add_spend', jsonb_build_object(
      'amount', p_amount,
      'points', v_points,
      'multiplier', p_multiplier
    ));
  end if;
end;
$$;

-- Function: redeem_reward
create or replace function redeem_reward(
  p_member_id   uuid,
  p_reward_id   uuid,
  p_staff_id    uuid default null
)
returns text language plpgsql security definer as $$
declare
  v_reward rewards%rowtype;
  v_member members%rowtype;
begin
  select * into v_reward from rewards where id = p_reward_id and is_active = true;
  if not found then
    return 'REWARD_NOT_FOUND';
  end if;

  select * into v_member from members where id = p_member_id;
  if not found then
    return 'MEMBER_NOT_FOUND';
  end if;

  if v_member.total_points < v_reward.points_cost then
    return 'INSUFFICIENT_POINTS';
  end if;

  -- Deduct points
  update members
  set total_points = total_points - v_reward.points_cost,
      updated_at = now()
  where id = p_member_id;

  -- Mark reward redeemed
  insert into member_rewards (member_id, reward_id, status, redeemed_at, redeemed_by)
  values (p_member_id, p_reward_id, 'redeemed', now(), p_staff_id)
  on conflict do nothing;

  -- Update redemption count
  update rewards
  set redemption_count = redemption_count + 1
  where id = p_reward_id;

  -- Log
  if p_staff_id is not null then
    insert into staff_actions (staff_id, member_id, action, details)
    values (p_staff_id, p_member_id, 'redeem_reward', jsonb_build_object(
      'reward_id', p_reward_id,
      'reward_title', v_reward.title,
      'points_cost', v_reward.points_cost
    ));
  end if;

  return 'OK';
end;
$$;

-- ============================================================
-- SEED: Sample rewards
-- ============================================================
insert into rewards (title, description, category, points_cost, tier_required)
values
  ('500 Arcade Credits', 'Load 500 credits to your arcade account.', 'arcade', 500, 'player'),
  ('Free Bowl Game', 'One complimentary bowling game for two.', 'vip', 750, 'player'),
  ('F&B Voucher AED 100', 'Use on any food or beverage order.', 'food', 1000, 'player'),
  ('VIP Seating Upgrade', 'Priority VIP seating for any live event.', 'vip', 1500, 'high_roller'),
  ('Triple777 Cap', 'Limited edition member merchandise.', 'merchandise', 2000, 'high_roller'),
  ('1000 Arcade Credits', 'Load 1000 credits to your arcade account.', 'arcade', 900, 'high_roller'),
  ('Legend Private Booth', 'Reserved private booth + snack platter.', 'vip', 5000, 'legend'),
  ('VIP Event Access', 'Access to the next exclusive Legend event.', 'events', 3000, 'legend');
