# Triple777 Super App — MVP

> Play. Bowl. Watch. Party. Belong.

The Triple777 Super App is the digital companion for Triple777 Dubai — connecting members with live sports, arcade gaming, loyalty rewards, events, and VIP experiences in one premium mobile experience.

## Tech Stack

| Layer | Choice |
|---|---|
| Framework | React Native + Expo SDK 52 |
| Language | TypeScript (strict) |
| Navigation | React Navigation 6 (native stack + bottom tabs) |
| Backend | Supabase (Postgres + Auth + Realtime + Storage) |
| State | Zustand |
| Push Notifications | Expo Notifications + Firebase FCM |
| Animations | React Native Reanimated 3 |
| QR Scanning | Expo Camera |
| Wallet | Apple Wallet + Google Wallet (pass issuer integration) |

## Project Structure

```
triple777-app/
├── App.tsx                     Entry point — auth init, splash, navigation
├── src/
│   ├── constants/
│   │   ├── colors.ts           Brand palette (black, neon pink, purple, gold)
│   │   ├── typography.ts       Type scale
│   │   └── layout.ts           Spacing, breakpoints
│   ├── types/
│   │   └── index.ts            Shared TypeScript types
│   ├── services/
│   │   ├── supabase.ts         Supabase client
│   │   ├── loyalty.ts          Tier logic, points calculation
│   │   └── notifications.ts    Push registration + templates
│   ├── store/
│   │   └── authStore.ts        Zustand auth + member state
│   ├── navigation/
│   │   ├── RootNavigator.tsx   Auth-gated root
│   │   ├── CustomerNavigator.tsx  Bottom tabs + stack
│   │   └── StaffNavigator.tsx  Staff portal stack
│   ├── components/
│   │   └── ui/
│   │       ├── NeonButton.tsx  Gradient button (primary / secondary / gold / ghost)
│   │       ├── TierBadge.tsx   Player / High Roller / Legend badge
│   │       ├── ProgressBar.tsx Animated loyalty progress
│   │       └── GlowCard.tsx    Dark card with neon glow shadow
│   └── screens/
│       ├── auth/
│       │   ├── SplashScreen.tsx   Animated logo + casino reel
│       │   ├── LoginScreen.tsx    Phone OTP + Apple + Google + Guest
│       │   └── OTPScreen.tsx      6-digit verification
│       ├── customer/
│       │   ├── HomeScreen.tsx     Hero banner, stats, quick actions, schedule
│       │   ├── MembershipCardScreen.tsx  Flip-animated card + QR + Wallet
│       │   ├── RewardsScreen.tsx  Available / Locked / Redeemed + categories
│       │   ├── LiveSportsScreen.tsx  Today / Tomorrow / Weekend + live scores
│       │   ├── EventsScreen.tsx   Featured + Upcoming with save/share
│       │   ├── ArcadeScreen.tsx   Credits, monthly challenge, leaderboard, prizes
│       │   └── ProfileScreen.tsx  Stats, referral code, settings, sign out
│       └── staff/
│           ├── StaffDashboardScreen.tsx  Live revenue, scan count, recent activity
│           ├── QRScannerScreen.tsx       Camera + member lookup + actions panel
│           └── MemberLookupScreen.tsx    Search by phone / name / member ID
├── supabase/
│   └── migrations/
│       └── 001_initial_schema.sql  Full DB schema + RLS + functions + seed
└── .env.example
```

## Loyalty Program

| Tier | Unlock | Color |
|---|---|---|
| Player | Free on signup | Silver |
| High Roller | AED 1,500 lifetime spend | Neon Pink |
| Legend | AED 5,000 lifetime spend | Gold |

- **1 AED = 1 Point**
- Bonus campaigns: 2× Tuesdays, Sports Finals, Birthday Week, Referral
- Tier upgrades trigger automatically via Postgres trigger on `total_spend`

## Screens

### Customer App

| Screen | Features |
|---|---|
| Splash | Animated 777 logo, neon glow, casino reel, tagline |
| Login | Phone OTP (Supabase), Apple Sign In, Google Sign In, Guest Mode |
| OTP | 6-box digit entry, auto-submit, 60s resend timer |
| Home | Greeting, tier badge, points/credits/visits stats, tier progress bar, featured offers carousel, quick actions grid, tonight's schedule |
| Membership Card | Flip animation (front: card art / back: QR code), Apple Wallet + Google Wallet buttons, stats, referral share |
| Rewards | Available / Locked / Redeemed tabs, category filter (Arcade, Food, VIP, Events, Merch), one-tap redemption flow |
| Live Sports | Today / Tomorrow / Weekend tabs, live score + minute indicator, venue showing badge, per-match reminder |
| Events | Featured event cards (gradient, save, share, reminder), upcoming list |
| Arcade | Credit balance, monthly challenge + progress, daily spin banner, achievements grid, leaderboard, prize catalogue |
| Profile | Avatar, tier, lifetime stats, referral code, menu (language, notifications, support, T&C), sign out |

### Staff Portal

| Screen | Features |
|---|---|
| Staff Dashboard | Live revenue, member count, QR scans, rewards redeemed, new members, VIP guests, real-time activity feed |
| QR Scanner | Full-camera scanner with animated scan line, member found panel (stats + tier), Add Spend / Redeem Reward / Issue Credits / View Profile actions |
| Member Lookup | Search by phone / name / member ID, expandable result cards with staff action shortcuts |

## Setup

### 1. Prerequisites

```bash
node >= 20
npm >= 10
expo-cli >= 0.17 (or npx expo)
```

### 2. Install

```bash
cd triple777-app
npm install
cp .env.example .env
```

Fill in your `.env`:
- `EXPO_PUBLIC_SUPABASE_URL` — from Supabase project settings
- `EXPO_PUBLIC_SUPABASE_ANON_KEY` — from Supabase project settings

### 3. Supabase Setup

1. Create a project at [supabase.com](https://supabase.com)
2. Run `supabase/migrations/001_initial_schema.sql` in the SQL editor
3. Enable Phone Auth in Authentication → Providers → Phone
4. (Optional) Enable Apple / Google OAuth providers

### 4. Run

```bash
npx expo start
```

Scan QR with Expo Go on iOS/Android, or press `i`/`a` for simulators.

### 5. Build for Production

```bash
npx eas build --platform ios
npx eas build --platform android
```

## Integrations Roadmap

| Integration | Status |
|---|---|
| Supabase Auth + DB | ✅ Schema ready |
| Phone OTP | ✅ |
| Apple Wallet | 🔜 Requires pass issuer cert |
| Google Wallet | 🔜 Requires Google Pay & Wallet APIs |
| Firebase FCM | 🔜 Add google-services.json |
| Foodics POS | 🔜 Phase 2 — webhook on transaction |
| WhatsApp Business | 🔜 Phase 2 — operational messaging |
| Meta Pixel | 🔜 Phase 3 — install tracking |
| Google Analytics | 🔜 Phase 3 |

## Version 2 Features (Planned)

- Bowling lane booking
- Tournament brackets
- Birthday packages
- Corporate packages
- Gift cards
- Digital game cards

## Version 3 Features (Planned)

- AI Concierge (personalized recommendations)
- Smart offers + predictive loyalty
- Customer segmentation
- Marketing automation
- Multi-location support

## Brand

- **Background**: `#0A0A0A` Matte Black
- **Accent 1**: `#FF2D6B` Neon Pink
- **Accent 2**: `#9B30FF` Electric Purple
- **Tier Gold**: `#FFD700` Legend Gold
- **Text**: `#FFFFFF` White
