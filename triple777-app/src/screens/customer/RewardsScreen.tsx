import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Colors } from '../../constants/colors';
import { Layout } from '../../constants/layout';
import { TierBadge } from '../../components/ui/TierBadge';
import { GlowCard } from '../../components/ui/GlowCard';
import { useAuthStore } from '../../store/authStore';
import { formatPoints, TIER_LABELS } from '../../services/loyalty';
import { RewardCategory, LoyaltyTier } from '../../types';

type RewardTab = 'available' | 'locked' | 'redeemed';

const MOCK_REWARDS = [
  {
    id: '1',
    title: '500 Arcade Credits',
    description: 'Load 500 credits straight to your arcade card.',
    category: 'arcade' as RewardCategory,
    points_cost: 500,
    tier_required: 'player' as LoyaltyTier,
    emoji: '🕹️',
    is_active: true,
  },
  {
    id: '2',
    title: 'Free Bowl Game',
    description: 'One complimentary bowling game for you and a friend.',
    category: 'vip' as RewardCategory,
    points_cost: 750,
    tier_required: 'player' as LoyaltyTier,
    emoji: '🎳',
    is_active: true,
  },
  {
    id: '3',
    title: 'VIP Seating Upgrade',
    description: 'Priority VIP seating for any upcoming live event.',
    category: 'vip' as RewardCategory,
    points_cost: 1500,
    tier_required: 'high_roller' as LoyaltyTier,
    emoji: '👑',
    is_active: true,
  },
  {
    id: '4',
    title: 'Triple777 Branded Cap',
    description: 'Exclusive member merchandise — limited edition.',
    category: 'merchandise' as RewardCategory,
    points_cost: 2000,
    tier_required: 'high_roller' as LoyaltyTier,
    emoji: '🧢',
    is_active: true,
  },
  {
    id: '5',
    title: 'Legend Private Booth',
    description: 'Reserved private booth for your next visit. Chef's snack platter included.',
    category: 'vip' as RewardCategory,
    points_cost: 5000,
    tier_required: 'legend' as LoyaltyTier,
    emoji: '🌟',
    is_active: true,
  },
  {
    id: '6',
    title: 'Food & Beverage Voucher AED 100',
    description: 'Use against any food or beverage order at Triple777.',
    category: 'food' as RewardCategory,
    points_cost: 1000,
    tier_required: 'player' as LoyaltyTier,
    emoji: '🍕',
    is_active: true,
  },
];

const CATEGORIES: { key: RewardCategory | 'all'; label: string; emoji: string }[] = [
  { key: 'all', label: 'All', emoji: '✨' },
  { key: 'arcade', label: 'Arcade', emoji: '🕹️' },
  { key: 'food', label: 'Food', emoji: '🍕' },
  { key: 'vip', label: 'VIP', emoji: '👑' },
  { key: 'events', label: 'Events', emoji: '🎉' },
  { key: 'merchandise', label: 'Merch', emoji: '🧢' },
];

interface Props {
  navigation: any;
}

export function RewardsScreen({ navigation }: Props) {
  const { member, isGuest } = useAuthStore();
  const [activeTab, setActiveTab] = useState<RewardTab>('available');
  const [activeCategory, setActiveCategory] = useState<RewardCategory | 'all'>('all');

  const userTierRank = { player: 0, high_roller: 1, legend: 2 };
  const memberTierRank = userTierRank[member?.tier ?? 'player'];

  const filteredRewards = MOCK_REWARDS.filter((r) => {
    const reqRank = userTierRank[r.tier_required];
    const isUnlocked = memberTierRank >= reqRank;
    const canAfford =
      (member?.total_points ?? 0) >= r.points_cost;

    if (activeTab === 'available') return isUnlocked && canAfford;
    if (activeTab === 'locked') return !isUnlocked || !canAfford;
    return false; // redeemed tab would pull from DB
  }).filter((r) =>
    activeCategory === 'all' ? true : r.category === activeCategory
  );

  const handleRedeem = (reward: (typeof MOCK_REWARDS)[0]) => {
    if (isGuest) {
      navigation.navigate('Login');
      return;
    }
    Alert.alert(
      `Redeem "${reward.title}"?`,
      `This will cost ${reward.points_cost.toLocaleString()} points. Staff will confirm the redemption at the venue.`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Redeem',
          style: 'default',
          onPress: () => Alert.alert('Success', 'Reward redeemed! Show this to staff.'),
        },
      ]
    );
  };

  return (
    <View style={styles.container}>
      {/* Header */}
      <LinearGradient colors={['#0A0A0A', '#111118']} style={styles.header}>
        <Text style={styles.title}>Rewards</Text>
        {member && (
          <View style={styles.pointsBadge}>
            <Text style={styles.pointsValue}>{formatPoints(member.total_points)}</Text>
            <Text style={styles.pointsLabel}> pts available</Text>
          </View>
        )}

        {/* Tabs */}
        <View style={styles.tabs}>
          {(['available', 'locked', 'redeemed'] as RewardTab[]).map((tab) => (
            <TouchableOpacity
              key={tab}
              style={[styles.tab, activeTab === tab && styles.tabActive]}
              onPress={() => setActiveTab(tab)}
            >
              <Text
                style={[styles.tabText, activeTab === tab && styles.tabTextActive]}
              >
                {tab.charAt(0).toUpperCase() + tab.slice(1)}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
      </LinearGradient>

      {/* Category Filter */}
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.categoryList}
        style={styles.categoryScroll}
      >
        {CATEGORIES.map((cat) => (
          <TouchableOpacity
            key={cat.key}
            style={[
              styles.catChip,
              activeCategory === cat.key && styles.catChipActive,
            ]}
            onPress={() => setActiveCategory(cat.key)}
          >
            <Text style={styles.catEmoji}>{cat.emoji}</Text>
            <Text
              style={[
                styles.catLabel,
                activeCategory === cat.key && styles.catLabelActive,
              ]}
            >
              {cat.label}
            </Text>
          </TouchableOpacity>
        ))}
      </ScrollView>

      {/* Rewards List */}
      <ScrollView
        contentContainerStyle={styles.list}
        showsVerticalScrollIndicator={false}
      >
        {filteredRewards.length === 0 && (
          <View style={styles.empty}>
            <Text style={styles.emptyEmoji}>🎁</Text>
            <Text style={styles.emptyTitle}>No rewards here yet</Text>
            <Text style={styles.emptySubtitle}>
              Keep spending and leveling up to unlock more rewards.
            </Text>
          </View>
        )}

        {filteredRewards.map((reward) => {
          const reqRank = userTierRank[reward.tier_required];
          const isUnlocked = memberTierRank >= reqRank;
          const canAfford = (member?.total_points ?? 0) >= reward.points_cost;

          return (
            <GlowCard
              key={reward.id}
              glowColor={isUnlocked && canAfford ? Colors.glowPink : 'transparent'}
              style={styles.rewardCard}
            >
              <View style={styles.rewardRow}>
                <View style={styles.rewardEmoji}>
                  <Text style={styles.rewardEmojiText}>{reward.emoji}</Text>
                </View>
                <View style={styles.rewardInfo}>
                  <Text style={styles.rewardTitle}>{reward.title}</Text>
                  <Text style={styles.rewardDesc}>{reward.description}</Text>
                  <View style={styles.rewardMeta}>
                    <Text style={styles.rewardPoints}>
                      {reward.points_cost.toLocaleString()} pts
                    </Text>
                    {reward.tier_required !== 'player' && (
                      <TierBadge tier={reward.tier_required} size="sm" />
                    )}
                  </View>
                </View>
              </View>

              <TouchableOpacity
                style={[
                  styles.redeemBtn,
                  !(isUnlocked && canAfford) && styles.redeemBtnDisabled,
                ]}
                onPress={() => handleRedeem(reward)}
                disabled={!(isUnlocked && canAfford)}
              >
                <Text
                  style={[
                    styles.redeemBtnText,
                    !(isUnlocked && canAfford) && styles.redeemBtnTextDisabled,
                  ]}
                >
                  {!isUnlocked
                    ? `Requires ${TIER_LABELS[reward.tier_required]}`
                    : !canAfford
                    ? 'Not enough points'
                    : 'Redeem Now'}
                </Text>
              </TouchableOpacity>
            </GlowCard>
          );
        })}

        <View style={{ height: 100 }} />
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.darkBg },
  header: {
    paddingTop: 60,
    paddingHorizontal: Layout.screenPaddingH,
    paddingBottom: 16,
  },
  title: {
    fontSize: 26,
    fontWeight: '800',
    color: Colors.white,
    marginBottom: 4,
  },
  pointsBadge: {
    flexDirection: 'row',
    alignItems: 'baseline',
    marginBottom: 16,
  },
  pointsValue: {
    fontSize: 28,
    fontWeight: '900',
    color: Colors.neonPink,
  },
  pointsLabel: {
    fontSize: 14,
    color: Colors.gray400,
  },
  tabs: {
    flexDirection: 'row',
    backgroundColor: Colors.gray800,
    borderRadius: Layout.buttonRadius,
    padding: 4,
  },
  tab: {
    flex: 1,
    paddingVertical: 8,
    alignItems: 'center',
    borderRadius: 8,
  },
  tabActive: {
    backgroundColor: Colors.neonPink,
  },
  tabText: {
    fontSize: 13,
    fontWeight: '600',
    color: Colors.gray400,
  },
  tabTextActive: { color: Colors.white },
  categoryScroll: { maxHeight: 56 },
  categoryList: {
    paddingHorizontal: Layout.screenPaddingH,
    paddingVertical: 10,
    gap: 8,
  },
  catChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 100,
    borderWidth: 1,
    borderColor: Colors.gray700,
    backgroundColor: Colors.gray800,
  },
  catChipActive: {
    borderColor: Colors.neonPink,
    backgroundColor: `${Colors.neonPink}20`,
  },
  catEmoji: { fontSize: 14 },
  catLabel: { fontSize: 12, fontWeight: '600', color: Colors.gray400 },
  catLabelActive: { color: Colors.neonPink },
  list: {
    padding: Layout.screenPaddingH,
    gap: 12,
  },
  rewardCard: {},
  rewardRow: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 12,
  },
  rewardEmoji: {
    width: 52,
    height: 52,
    backgroundColor: Colors.gray700,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
  },
  rewardEmojiText: { fontSize: 26 },
  rewardInfo: { flex: 1, gap: 4 },
  rewardTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: Colors.white,
  },
  rewardDesc: {
    fontSize: 12,
    color: Colors.gray400,
    lineHeight: 18,
  },
  rewardMeta: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginTop: 4,
  },
  rewardPoints: {
    fontSize: 13,
    fontWeight: '700',
    color: Colors.neonPink,
  },
  redeemBtn: {
    backgroundColor: Colors.neonPink,
    borderRadius: Layout.tagRadius,
    paddingVertical: 10,
    alignItems: 'center',
  },
  redeemBtnDisabled: {
    backgroundColor: Colors.gray700,
  },
  redeemBtnText: {
    color: Colors.white,
    fontSize: 13,
    fontWeight: '700',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  redeemBtnTextDisabled: { color: Colors.gray500 },
  empty: {
    alignItems: 'center',
    paddingVertical: 60,
    gap: 12,
  },
  emptyEmoji: { fontSize: 48 },
  emptyTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: Colors.white,
  },
  emptySubtitle: {
    fontSize: 13,
    color: Colors.gray400,
    textAlign: 'center',
    lineHeight: 20,
  },
});
