import React, { useCallback } from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  ImageBackground,
  RefreshControl,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Colors } from '../../constants/colors';
import { Layout } from '../../constants/layout';
import { ProgressBar } from '../../components/ui/ProgressBar';
import { TierBadge } from '../../components/ui/TierBadge';
import { GlowCard } from '../../components/ui/GlowCard';
import { useAuthStore } from '../../store/authStore';
import {
  TIER_COLORS,
  getProgressToNextTier,
  getSpendToNextTier,
  formatSpend,
  formatPoints,
} from '../../services/loyalty';

const QUICK_ACTIONS = [
  { id: 'card', icon: '🪪', label: 'My Card', screen: 'MemberCard' },
  { id: 'rewards', icon: '🎁', label: 'Rewards', screen: 'Rewards' },
  { id: 'events', icon: '🎉', label: 'Events', screen: 'Events' },
  { id: 'arcade', icon: '🕹️', label: 'Arcade', screen: 'Arcade' },
  { id: 'sports', icon: '⚽', label: 'Sports', screen: 'LiveSports' },
  { id: 'profile', icon: '👤', label: 'Profile', screen: 'Profile' },
];

const FEATURED_OFFERS = [
  {
    id: '1',
    title: '2x Points Tuesday',
    subtitle: 'Double points on all spend today',
    color: Colors.electricPurple,
    emoji: '✨',
  },
  {
    id: '2',
    title: 'DJ Night',
    subtitle: 'Live DJ set starts at 9 PM tonight',
    color: Colors.neonPink,
    emoji: '🎵',
  },
  {
    id: '3',
    title: 'UCL Semi-Final',
    subtitle: 'Showing live on all screens',
    color: '#1a6b3c',
    emoji: '⚽',
  },
];

interface Props {
  navigation: any;
}

export function HomeScreen({ navigation }: Props) {
  const { member, isGuest, refreshMember } = useAuthStore();
  const [refreshing, setRefreshing] = React.useState(false);

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    await refreshMember();
    setRefreshing(false);
  }, [refreshMember]);

  const tier = member?.tier ?? 'player';
  const tierColor = TIER_COLORS[tier];
  const progress = member
    ? getProgressToNextTier(member.total_spend, tier)
    : 0;
  const spendToNext = member
    ? getSpendToNextTier(member.total_spend, tier)
    : null;

  const displayName = isGuest
    ? 'Guest'
    : member?.full_name?.split(' ')[0] ?? 'Member';

  const hour = new Date().getHours();
  const greeting =
    hour < 12 ? 'Good morning' : hour < 18 ? 'Good afternoon' : 'Good evening';

  return (
    <View style={styles.container}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            tintColor={Colors.neonPink}
          />
        }
      >
        {/* Header */}
        <LinearGradient
          colors={['#1A0A1A', '#0A0A1A']}
          style={styles.header}
        >
          <View style={styles.headerTop}>
            <View>
              <Text style={styles.greeting}>
                {greeting}, {displayName} 👋
              </Text>
              {member && <TierBadge tier={member.tier} size="sm" />}
            </View>
            <TouchableOpacity
              style={styles.notifBtn}
              onPress={() => navigation.navigate('Notifications')}
            >
              <Text style={styles.notifIcon}>🔔</Text>
              <View style={styles.notifDot} />
            </TouchableOpacity>
          </View>

          {/* Points / Spend summary */}
          {member && (
            <GlowCard glowColor={tierColor} style={styles.statsCard}>
              <View style={styles.statsRow}>
                <View style={styles.statItem}>
                  <Text style={styles.statValue}>{formatPoints(member.total_points)}</Text>
                  <Text style={styles.statLabel}>Points</Text>
                </View>
                <View style={styles.statDivider} />
                <View style={styles.statItem}>
                  <Text style={styles.statValue}>{member.arcade_credits}</Text>
                  <Text style={styles.statLabel}>Credits</Text>
                </View>
                <View style={styles.statDivider} />
                <View style={styles.statItem}>
                  <Text style={styles.statValue}>{member.visit_count}</Text>
                  <Text style={styles.statLabel}>Visits</Text>
                </View>
              </View>

              {tier !== 'legend' && spendToNext !== null && (
                <View style={styles.progressContainer}>
                  <ProgressBar progress={progress} color={tierColor} />
                  <Text style={styles.progressLabel}>
                    {formatSpend(spendToNext)} to next tier
                  </Text>
                </View>
              )}

              {tier === 'legend' && (
                <Text style={styles.legendLabel}>✨ Legend Status — Pinnacle achieved</Text>
              )}
            </GlowCard>
          )}

          {isGuest && (
            <TouchableOpacity
              style={styles.guestBanner}
              onPress={() => navigation.navigate('Login')}
            >
              <Text style={styles.guestBannerText}>
                🪪 Create a free membership to earn rewards →
              </Text>
            </TouchableOpacity>
          )}
        </LinearGradient>

        {/* Featured Offers Carousel */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Featured Tonight</Text>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.offersList}
          >
            {FEATURED_OFFERS.map((offer) => (
              <TouchableOpacity key={offer.id} activeOpacity={0.85}>
                <LinearGradient
                  colors={[offer.color, `${offer.color}88`]}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 1 }}
                  style={styles.offerCard}
                >
                  <Text style={styles.offerEmoji}>{offer.emoji}</Text>
                  <Text style={styles.offerTitle}>{offer.title}</Text>
                  <Text style={styles.offerSubtitle}>{offer.subtitle}</Text>
                </LinearGradient>
              </TouchableOpacity>
            ))}
          </ScrollView>
        </View>

        {/* Quick Actions */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Quick Access</Text>
          <View style={styles.quickGrid}>
            {QUICK_ACTIONS.map((action) => (
              <TouchableOpacity
                key={action.id}
                style={styles.quickItem}
                onPress={() => navigation.navigate(action.screen)}
                activeOpacity={0.75}
              >
                <View style={styles.quickIconBox}>
                  <Text style={styles.quickIcon}>{action.icon}</Text>
                </View>
                <Text style={styles.quickLabel}>{action.label}</Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        {/* Tonight's schedule */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Tonight's Schedule</Text>
            <TouchableOpacity onPress={() => navigation.navigate('Events')}>
              <Text style={styles.seeAll}>See All</Text>
            </TouchableOpacity>
          </View>

          <ScheduleItem time="7:00 PM" title="UCL Live — Big Screen" icon="⚽" />
          <ScheduleItem time="9:00 PM" title="DJ Night — Main Floor" icon="🎵" />
          <ScheduleItem time="10:00 PM" title="Arcade Tournament Finals" icon="🕹️" />
        </View>

        {/* Bottom padding */}
        <View style={{ height: 100 }} />
      </ScrollView>
    </View>
  );
}

function ScheduleItem({
  time,
  title,
  icon,
}: {
  time: string;
  title: string;
  icon: string;
}) {
  return (
    <View style={schedStyles.row}>
      <Text style={schedStyles.time}>{time}</Text>
      <View style={schedStyles.content}>
        <Text style={schedStyles.icon}>{icon}</Text>
        <Text style={schedStyles.title}>{title}</Text>
      </View>
    </View>
  );
}

const schedStyles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: Colors.gray800,
    gap: 16,
  },
  time: {
    width: 70,
    fontSize: 12,
    color: Colors.neonPink,
    fontWeight: '600',
  },
  content: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  icon: { fontSize: 18 },
  title: {
    flex: 1,
    fontSize: 14,
    fontWeight: '500',
    color: Colors.white,
  },
});

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.darkBg,
  },
  header: {
    paddingTop: 60,
    paddingHorizontal: Layout.screenPaddingH,
    paddingBottom: 24,
  },
  headerTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 20,
  },
  greeting: {
    fontSize: 22,
    fontWeight: '700',
    color: Colors.white,
    marginBottom: 6,
  },
  notifBtn: {
    width: 44,
    height: 44,
    backgroundColor: Colors.gray800,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
  },
  notifIcon: { fontSize: 20 },
  notifDot: {
    position: 'absolute',
    top: 8,
    right: 8,
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: Colors.neonPink,
    borderWidth: 1.5,
    borderColor: Colors.gray800,
  },
  statsCard: { marginTop: 4 },
  statsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-around',
    marginBottom: 16,
  },
  statItem: { alignItems: 'center' },
  statValue: {
    fontSize: 24,
    fontWeight: '800',
    color: Colors.white,
    fontVariant: ['tabular-nums'],
  },
  statLabel: {
    fontSize: 11,
    color: Colors.gray400,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    marginTop: 2,
  },
  statDivider: {
    width: 1,
    height: 40,
    backgroundColor: Colors.gray700,
  },
  progressContainer: { gap: 6 },
  progressLabel: {
    fontSize: 11,
    color: Colors.gray400,
    textAlign: 'right',
  },
  legendLabel: {
    fontSize: 13,
    color: Colors.legendGold,
    fontWeight: '600',
    textAlign: 'center',
  },
  guestBanner: {
    marginTop: 12,
    backgroundColor: Colors.gray800,
    borderRadius: Layout.buttonRadius,
    padding: 14,
    borderWidth: 1,
    borderColor: Colors.gray700,
  },
  guestBannerText: {
    color: Colors.gray200,
    fontSize: 13,
    fontWeight: '500',
    textAlign: 'center',
  },
  section: {
    paddingHorizontal: Layout.screenPaddingH,
    paddingTop: 28,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 14,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: Colors.white,
    marginBottom: 14,
  },
  seeAll: {
    fontSize: 13,
    color: Colors.neonPink,
    fontWeight: '600',
  },
  offersList: {
    gap: 12,
    paddingRight: Layout.screenPaddingH,
  },
  offerCard: {
    width: 220,
    height: 120,
    borderRadius: Layout.cardRadius,
    padding: 16,
    justifyContent: 'flex-end',
  },
  offerEmoji: { fontSize: 28, marginBottom: 6 },
  offerTitle: {
    fontSize: 15,
    fontWeight: '800',
    color: Colors.white,
  },
  offerSubtitle: {
    fontSize: 12,
    color: 'rgba(255,255,255,0.75)',
    marginTop: 2,
  },
  quickGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },
  quickItem: {
    width: (Layout.window.width - Layout.screenPaddingH * 2 - 12 * 2) / 3,
    alignItems: 'center',
    gap: 8,
  },
  quickIconBox: {
    width: '100%',
    aspectRatio: 1,
    backgroundColor: Colors.cardBg,
    borderRadius: Layout.cardRadius,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: Colors.gray700,
  },
  quickIcon: { fontSize: 28 },
  quickLabel: {
    fontSize: 12,
    color: Colors.gray300,
    fontWeight: '500',
  },
});
