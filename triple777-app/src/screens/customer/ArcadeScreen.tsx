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
import { GlowCard } from '../../components/ui/GlowCard';
import { ProgressBar } from '../../components/ui/ProgressBar';
import { useAuthStore } from '../../store/authStore';

const MOCK_LEADERBOARD = [
  { rank: 1, name: 'Ahmed K.', memberNum: 'T777001', score: 48200, tier: 'legend' as const },
  { rank: 2, name: 'Sarah M.', memberNum: 'T777002', score: 44100, tier: 'high_roller' as const },
  { rank: 3, name: 'Omar J.', memberNum: 'T777003', score: 39800, tier: 'high_roller' as const },
  { rank: 4, name: 'Fatima R.', memberNum: 'T777004', score: 31500, tier: 'player' as const },
  { rank: 5, name: 'Khalid N.', memberNum: 'T777005', score: 28900, tier: 'player' as const },
];

const ACHIEVEMENTS = [
  { id: '1', icon: '🎯', name: 'First Strike', desc: 'Win your first arcade game', unlocked: true },
  { id: '2', icon: '🔥', name: 'On Fire', desc: '5 wins in a row', unlocked: true },
  { id: '3', icon: '⚡', name: 'Speed Demon', desc: 'Beat a game in under 60 seconds', unlocked: false },
  { id: '4', icon: '🏆', name: 'Tournament King', desc: 'Win a monthly tournament', unlocked: false },
  { id: '5', icon: '💎', name: 'High Scorer', desc: 'Score over 50,000 points', unlocked: false },
  { id: '6', icon: '🌙', name: 'Night Owl', desc: 'Play after midnight', unlocked: true },
];

const MONTHLY_CHALLENGE = {
  title: 'June Challenge: Pinball Royale',
  desc: 'Reach 10,000 points on Pinball to earn 1,000 bonus credits.',
  progress: 6200,
  target: 10000,
  ends: 'Jun 30',
};

const PRIZE_CATALOGUE = [
  { id: '1', name: 'Triple777 Cap', credits: 5000, emoji: '🧢' },
  { id: '2', name: 'Gaming Mouse', credits: 12000, emoji: '🖱️' },
  { id: '3', name: 'AED 100 Voucher', credits: 8000, emoji: '💳' },
  { id: '4', name: 'PlayStation Game', credits: 20000, emoji: '🎮' },
];

interface Props {
  navigation: any;
}

export function ArcadeScreen({ navigation }: Props) {
  const { member, isGuest } = useAuthStore();
  const [activeTab, setActiveTab] = useState<'overview' | 'leaderboard' | 'prizes'>('overview');

  const credits = member?.arcade_credits ?? 0;

  return (
    <View style={styles.container}>
      {/* Header */}
      <LinearGradient colors={['#0A0A16', '#0A001A']} style={styles.header}>
        <Text style={styles.title}>Arcade</Text>

        {/* Credits display */}
        <GlowCard glowColor={Colors.glowPurple} style={styles.creditsCard}>
          <Text style={styles.creditsLabel}>MY CREDITS</Text>
          <Text style={styles.creditsValue}>{credits.toLocaleString()}</Text>
          {isGuest && (
            <TouchableOpacity onPress={() => navigation.navigate('Login')}>
              <Text style={styles.creditsGuestHint}>
                Sign in to earn credits →
              </Text>
            </TouchableOpacity>
          )}
        </GlowCard>

        {/* Tabs */}
        <View style={styles.tabs}>
          {(['overview', 'leaderboard', 'prizes'] as const).map((tab) => (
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

      <ScrollView
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        {/* Overview Tab */}
        {activeTab === 'overview' && (
          <>
            {/* Monthly Challenge */}
            <GlowCard glowColor={Colors.glowPurple} style={styles.challengeCard}>
              <Text style={styles.challengeEmoji}>🎯</Text>
              <Text style={styles.challengeTitle}>{MONTHLY_CHALLENGE.title}</Text>
              <Text style={styles.challengeDesc}>{MONTHLY_CHALLENGE.desc}</Text>
              <ProgressBar
                progress={MONTHLY_CHALLENGE.progress / MONTHLY_CHALLENGE.target}
                color={Colors.electricPurple}
                style={{ marginTop: 12 }}
              />
              <View style={styles.challengeFooter}>
                <Text style={styles.challengeProgress}>
                  {MONTHLY_CHALLENGE.progress.toLocaleString()} / {MONTHLY_CHALLENGE.target.toLocaleString()}
                </Text>
                <Text style={styles.challengeEnds}>Ends {MONTHLY_CHALLENGE.ends}</Text>
              </View>
            </GlowCard>

            {/* Spin Bonus */}
            <TouchableOpacity
              onPress={() => Alert.alert('Spin Bonus', 'Daily spin available! Come visit the venue to spin for bonus credits.')}
            >
              <LinearGradient
                colors={[Colors.electricPurple, Colors.neonPink]}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 0 }}
                style={styles.spinBanner}
              >
                <Text style={styles.spinEmoji}>🎰</Text>
                <View>
                  <Text style={styles.spinTitle}>Daily Spin Bonus</Text>
                  <Text style={styles.spinSubtitle}>Visit the venue to claim!</Text>
                </View>
                <Text style={styles.spinArrow}>→</Text>
              </LinearGradient>
            </TouchableOpacity>

            {/* Achievements */}
            <Text style={styles.sectionTitle}>Achievements</Text>
            <View style={styles.achievementsGrid}>
              {ACHIEVEMENTS.map((a) => (
                <View
                  key={a.id}
                  style={[
                    styles.achievementItem,
                    !a.unlocked && styles.achievementLocked,
                  ]}
                >
                  <Text style={[styles.achievementIcon, !a.unlocked && { opacity: 0.3 }]}>
                    {a.icon}
                  </Text>
                  <Text
                    style={[
                      styles.achievementName,
                      !a.unlocked && { color: Colors.gray600 },
                    ]}
                  >
                    {a.name}
                  </Text>
                </View>
              ))}
            </View>
          </>
        )}

        {/* Leaderboard Tab */}
        {activeTab === 'leaderboard' && (
          <>
            <Text style={styles.sectionTitle}>Monthly Leaderboard</Text>
            {MOCK_LEADERBOARD.map((entry) => (
              <GlowCard
                key={entry.rank}
                glowColor={entry.rank === 1 ? Colors.glowGold : Colors.glowPurple}
                style={styles.leaderRow}
              >
                <View style={styles.rankBadge}>
                  <Text
                    style={[
                      styles.rankNum,
                      entry.rank === 1 && { color: Colors.legendGold },
                      entry.rank === 2 && { color: Colors.gray300 },
                      entry.rank === 3 && { color: '#CD7F32' },
                    ]}
                  >
                    {entry.rank === 1 ? '🥇' : entry.rank === 2 ? '🥈' : entry.rank === 3 ? '🥉' : `#${entry.rank}`}
                  </Text>
                </View>
                <View style={styles.leaderInfo}>
                  <Text style={styles.leaderName}>{entry.name}</Text>
                  <Text style={styles.leaderNum}>{entry.memberNum}</Text>
                </View>
                <Text style={styles.leaderScore}>
                  {entry.score.toLocaleString()} pts
                </Text>
              </GlowCard>
            ))}
          </>
        )}

        {/* Prizes Tab */}
        {activeTab === 'prizes' && (
          <>
            <Text style={styles.sectionTitle}>Prize Catalogue</Text>
            <View style={styles.prizesGrid}>
              {PRIZE_CATALOGUE.map((prize) => {
                const canAfford = credits >= prize.credits;
                return (
                  <TouchableOpacity
                    key={prize.id}
                    style={[styles.prizeCard, !canAfford && styles.prizeCardLocked]}
                    onPress={() =>
                      canAfford
                        ? Alert.alert('Redeem Prize', `Exchange ${prize.credits.toLocaleString()} credits for ${prize.name}?`)
                        : Alert.alert('Not enough credits', `You need ${(prize.credits - credits).toLocaleString()} more credits.`)
                    }
                  >
                    <Text style={styles.prizeEmoji}>{prize.emoji}</Text>
                    <Text style={styles.prizeName}>{prize.name}</Text>
                    <Text
                      style={[
                        styles.prizeCredits,
                        canAfford && { color: Colors.electricPurple },
                      ]}
                    >
                      {prize.credits.toLocaleString()} credits
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </View>
          </>
        )}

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
    marginBottom: 16,
  },
  creditsCard: { marginBottom: 16 },
  creditsLabel: {
    fontSize: 10,
    fontWeight: '800',
    color: Colors.gray400,
    letterSpacing: 2,
    textTransform: 'uppercase',
    marginBottom: 4,
  },
  creditsValue: {
    fontSize: 40,
    fontWeight: '900',
    color: Colors.electricPurple,
    fontVariant: ['tabular-nums'],
    textShadowColor: Colors.electricPurple,
    textShadowOffset: { width: 0, height: 0 },
    textShadowRadius: 10,
  },
  creditsGuestHint: {
    fontSize: 13,
    color: Colors.neonPink,
    fontWeight: '600',
    marginTop: 6,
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
  tabActive: { backgroundColor: Colors.electricPurple },
  tabText: { fontSize: 13, fontWeight: '600', color: Colors.gray400 },
  tabTextActive: { color: Colors.white },
  content: {
    padding: Layout.screenPaddingH,
    gap: 12,
  },
  challengeCard: {},
  challengeEmoji: { fontSize: 32, marginBottom: 8 },
  challengeTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: Colors.white,
    marginBottom: 4,
  },
  challengeDesc: {
    fontSize: 13,
    color: Colors.gray400,
    lineHeight: 19,
  },
  challengeFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 8,
  },
  challengeProgress: {
    fontSize: 12,
    color: Colors.electricPurple,
    fontWeight: '600',
  },
  challengeEnds: {
    fontSize: 12,
    color: Colors.gray500,
  },
  spinBanner: {
    borderRadius: Layout.cardRadius,
    padding: 16,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  spinEmoji: { fontSize: 32 },
  spinTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: Colors.white,
  },
  spinSubtitle: {
    fontSize: 12,
    color: 'rgba(255,255,255,0.7)',
  },
  spinArrow: {
    marginLeft: 'auto',
    fontSize: 20,
    color: Colors.white,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: Colors.white,
    marginTop: 8,
    marginBottom: 4,
  },
  achievementsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },
  achievementItem: {
    width: (Layout.window.width - Layout.screenPaddingH * 2 - 10 * 2) / 3,
    backgroundColor: Colors.cardBg,
    borderRadius: 12,
    padding: 12,
    alignItems: 'center',
    gap: 6,
    borderWidth: 1,
    borderColor: Colors.gray700,
  },
  achievementLocked: {
    opacity: 0.5,
  },
  achievementIcon: { fontSize: 28 },
  achievementName: {
    fontSize: 11,
    fontWeight: '600',
    color: Colors.gray200,
    textAlign: 'center',
  },
  leaderRow: { marginBottom: 0 },
  rankBadge: { width: 44, alignItems: 'center' },
  rankNum: {
    fontSize: 18,
    fontWeight: '900',
    color: Colors.gray400,
  },
  leaderInfo: { flex: 1 },
  leaderName: {
    fontSize: 14,
    fontWeight: '700',
    color: Colors.white,
  },
  leaderNum: {
    fontSize: 11,
    color: Colors.gray500,
    marginTop: 2,
  },
  leaderScore: {
    fontSize: 14,
    fontWeight: '700',
    color: Colors.electricPurple,
  },
  prizesGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },
  prizeCard: {
    width: (Layout.window.width - Layout.screenPaddingH * 2 - 10) / 2,
    backgroundColor: Colors.cardBg,
    borderRadius: 12,
    padding: 16,
    alignItems: 'center',
    gap: 8,
    borderWidth: 1,
    borderColor: Colors.gray700,
  },
  prizeCardLocked: { opacity: 0.5 },
  prizeEmoji: { fontSize: 36 },
  prizeName: {
    fontSize: 13,
    fontWeight: '600',
    color: Colors.white,
    textAlign: 'center',
  },
  prizeCredits: {
    fontSize: 12,
    color: Colors.gray400,
    fontWeight: '600',
  },
});
