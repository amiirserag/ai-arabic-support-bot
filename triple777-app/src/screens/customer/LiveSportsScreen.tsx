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
import { SportMatch } from '../../types';

type DayFilter = 'today' | 'tomorrow' | 'weekend';

const MOCK_MATCHES: SportMatch[] = [
  {
    id: '1',
    league: 'champions_league',
    home_team: 'Real Madrid',
    away_team: 'Bayern Munich',
    home_score: 1,
    away_score: 0,
    kickoff_at: new Date(Date.now() - 1800000).toISOString(), // 30min ago = live
    status: 'live',
    venue_showing: true,
    screen_number: 1,
  },
  {
    id: '2',
    league: 'premier_league',
    home_team: 'Arsenal',
    away_team: 'Man City',
    home_score: null,
    away_score: null,
    kickoff_at: new Date(Date.now() + 7200000).toISOString(), // +2h
    status: 'upcoming',
    venue_showing: true,
    screen_number: 2,
  },
  {
    id: '3',
    league: 'premier_league',
    home_team: 'Liverpool',
    away_team: 'Chelsea',
    home_score: null,
    away_score: null,
    kickoff_at: new Date(Date.now() + 10800000).toISOString(),
    status: 'upcoming',
    venue_showing: false,
    screen_number: null,
  },
  {
    id: '4',
    league: 'la_liga',
    home_team: 'Barcelona',
    away_team: 'Atletico Madrid',
    home_score: null,
    away_score: null,
    kickoff_at: new Date(Date.now() + 86400000).toISOString(), // tomorrow
    status: 'upcoming',
    venue_showing: true,
    screen_number: 1,
  },
  {
    id: '5',
    league: 'ufc',
    home_team: 'Jon Jones',
    away_team: 'Stipe Miocic',
    home_score: null,
    away_score: null,
    kickoff_at: new Date(Date.now() + 172800000).toISOString(), // +2 days
    status: 'upcoming',
    venue_showing: true,
    screen_number: null,
  },
];

const LEAGUE_LABELS: Record<string, string> = {
  champions_league: '🏆 UCL',
  premier_league: '🏴󠁧󠁢󠁥󠁮󠁧󠁿 PL',
  la_liga: '🇪🇸 La Liga',
  serie_a: '🇮🇹 Serie A',
  ufc: '🥊 UFC',
  formula1: '🏎️ F1',
  nba: '🏀 NBA',
  other: '⚽ Match',
};

function formatKickoff(dateStr: string): string {
  const date = new Date(dateStr);
  return date.toLocaleTimeString('en-AE', { hour: '2-digit', minute: '2-digit' });
}

function getMinutesFromKickoff(dateStr: string): number {
  return Math.round((Date.now() - new Date(dateStr).getTime()) / 60000);
}

interface Props {
  navigation: any;
}

export function LiveSportsScreen({ navigation }: Props) {
  const [activeDay, setActiveDay] = useState<DayFilter>('today');

  const now = Date.now();
  const filtered = MOCK_MATCHES.filter((m) => {
    const kickoff = new Date(m.kickoff_at).getTime();
    const dayMs = 86400000;
    if (activeDay === 'today')
      return kickoff > now - dayMs && kickoff < now + dayMs;
    if (activeDay === 'tomorrow')
      return kickoff > now + dayMs && kickoff < now + dayMs * 2;
    return kickoff > now + dayMs * 2;
  });

  const liveMatches = filtered.filter((m) => m.status === 'live');

  return (
    <View style={styles.container}>
      <LinearGradient colors={['#0A0A0A', '#0A140A']} style={styles.header}>
        <Text style={styles.title}>Live Sports</Text>
        <Text style={styles.subtitle}>All matches shown at Triple777 Dubai</Text>

        {/* Day tabs */}
        <View style={styles.tabs}>
          {(['today', 'tomorrow', 'weekend'] as DayFilter[]).map((day) => (
            <TouchableOpacity
              key={day}
              style={[styles.tab, activeDay === day && styles.tabActive]}
              onPress={() => setActiveDay(day)}
            >
              <Text
                style={[styles.tabText, activeDay === day && styles.tabTextActive]}
              >
                {day.charAt(0).toUpperCase() + day.slice(1)}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
      </LinearGradient>

      <ScrollView
        contentContainerStyle={styles.list}
        showsVerticalScrollIndicator={false}
      >
        {/* Live now banner */}
        {liveMatches.length > 0 && (
          <View style={styles.liveHeader}>
            <View style={styles.liveDot} />
            <Text style={styles.liveHeaderText}>LIVE NOW</Text>
          </View>
        )}

        {filtered.length === 0 && (
          <View style={styles.empty}>
            <Text style={styles.emptyEmoji}>📺</Text>
            <Text style={styles.emptyTitle}>No matches scheduled</Text>
            <Text style={styles.emptySubtitle}>
              Check back for upcoming fixtures.
            </Text>
          </View>
        )}

        {filtered.map((match) => (
          <MatchCard
            key={match.id}
            match={match}
            onSetReminder={() =>
              Alert.alert(
                'Reminder Set',
                `You'll get a notification before ${match.home_team} vs ${match.away_team}.`
              )
            }
          />
        ))}

        <View style={{ height: 100 }} />
      </ScrollView>
    </View>
  );
}

function MatchCard({
  match,
  onSetReminder,
}: {
  match: SportMatch;
  onSetReminder: () => void;
}) {
  const isLive = match.status === 'live';
  const minutesLive = isLive ? getMinutesFromKickoff(match.kickoff_at) : 0;

  return (
    <GlowCard
      glowColor={isLive ? Colors.glowPink : Colors.glowPurple}
      style={styles.matchCard}
    >
      {/* League + Status */}
      <View style={styles.matchTop}>
        <Text style={styles.leagueLabel}>{LEAGUE_LABELS[match.league]}</Text>
        {isLive ? (
          <View style={styles.liveBadge}>
            <View style={styles.liveBadgeDot} />
            <Text style={styles.liveBadgeText}>{minutesLive}'</Text>
          </View>
        ) : (
          <Text style={styles.kickoffTime}>{formatKickoff(match.kickoff_at)}</Text>
        )}
      </View>

      {/* Teams + Score */}
      <View style={styles.teamsRow}>
        <Text style={styles.teamName}>{match.home_team}</Text>
        {isLive ? (
          <View style={styles.scoreBox}>
            <Text style={styles.score}>
              {match.home_score} - {match.away_score}
            </Text>
          </View>
        ) : (
          <Text style={styles.vs}>VS</Text>
        )}
        <Text style={[styles.teamName, styles.teamNameRight]}>
          {match.away_team}
        </Text>
      </View>

      {/* Venue info */}
      <View style={styles.matchBottom}>
        {match.venue_showing ? (
          <View style={styles.showingBadge}>
            <Text style={styles.showingText}>
              📺 Showing on Screen {match.screen_number}
            </Text>
          </View>
        ) : (
          <Text style={styles.notShowing}>Not showing at venue</Text>
        )}

        {!isLive && (
          <TouchableOpacity style={styles.reminderBtn} onPress={onSetReminder}>
            <Text style={styles.reminderText}>🔔 Remind Me</Text>
          </TouchableOpacity>
        )}
      </View>
    </GlowCard>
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
  subtitle: {
    fontSize: 13,
    color: Colors.gray400,
    marginBottom: 16,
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
  tabActive: { backgroundColor: Colors.success },
  tabText: { fontSize: 13, fontWeight: '600', color: Colors.gray400 },
  tabTextActive: { color: Colors.white },
  list: {
    padding: Layout.screenPaddingH,
    gap: 12,
  },
  liveHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 4,
  },
  liveDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: Colors.error,
  },
  liveHeaderText: {
    fontSize: 11,
    fontWeight: '800',
    color: Colors.error,
    letterSpacing: 2,
  },
  matchCard: {},
  matchTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  leagueLabel: {
    fontSize: 12,
    fontWeight: '600',
    color: Colors.gray400,
  },
  liveBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: `${Colors.error}20`,
    borderRadius: 100,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderWidth: 1,
    borderColor: Colors.error,
  },
  liveBadgeDot: {
    width: 5,
    height: 5,
    borderRadius: 3,
    backgroundColor: Colors.error,
  },
  liveBadgeText: {
    fontSize: 12,
    fontWeight: '700',
    color: Colors.error,
  },
  kickoffTime: {
    fontSize: 14,
    fontWeight: '600',
    color: Colors.gray300,
  },
  teamsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginBottom: 16,
  },
  teamName: {
    flex: 1,
    fontSize: 15,
    fontWeight: '700',
    color: Colors.white,
  },
  teamNameRight: { textAlign: 'right' },
  vs: {
    fontSize: 11,
    fontWeight: '800',
    color: Colors.gray500,
    letterSpacing: 1,
  },
  scoreBox: {
    paddingHorizontal: 14,
    paddingVertical: 6,
    backgroundColor: Colors.error,
    borderRadius: 8,
  },
  score: {
    fontSize: 18,
    fontWeight: '900',
    color: Colors.white,
  },
  matchBottom: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  showingBadge: {
    backgroundColor: `${Colors.success}20`,
    borderRadius: 6,
    paddingHorizontal: 8,
    paddingVertical: 4,
  },
  showingText: {
    fontSize: 11,
    color: Colors.success,
    fontWeight: '600',
  },
  notShowing: {
    fontSize: 11,
    color: Colors.gray500,
  },
  reminderBtn: {
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 6,
    backgroundColor: Colors.gray700,
  },
  reminderText: {
    fontSize: 11,
    fontWeight: '600',
    color: Colors.gray200,
  },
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
  },
});
