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
import { Event, EventCategory } from '../../types';
import { format, isToday, isTomorrow } from 'date-fns';

const MOCK_EVENTS: (Event & { emoji: string })[] = [
  {
    id: '1',
    title: 'Friday Night DJ — Sango',
    description: 'International DJ Sango brings an electrifying set to Triple777. Exclusive member early access from 8 PM.',
    category: 'music',
    starts_at: new Date(Date.now() + 5 * 3600000).toISOString(),
    ends_at: new Date(Date.now() + 10 * 3600000).toISOString(),
    image_url: null,
    venue_area: 'Main Floor',
    is_featured: true,
    capacity: 300,
    attendee_count: 180,
    ticket_price: null,
    emoji: '🎵',
  },
  {
    id: '2',
    title: 'UCL Final Watch Party',
    description: 'Watch the UEFA Champions League Final live on our giant screens with your crew.',
    category: 'sports',
    starts_at: new Date(Date.now() + 24 * 3600000).toISOString(),
    ends_at: new Date(Date.now() + 27 * 3600000).toISOString(),
    image_url: null,
    venue_area: 'Sports Lounge',
    is_featured: true,
    capacity: 200,
    attendee_count: 156,
    ticket_price: null,
    emoji: '⚽',
  },
  {
    id: '3',
    title: 'Arcade Tournament — Season 4',
    description: 'Compete for the monthly Arcade Championship title and 10,000 credits. Top 3 get exclusive badges.',
    category: 'tournament',
    starts_at: new Date(Date.now() + 48 * 3600000).toISOString(),
    ends_at: new Date(Date.now() + 52 * 3600000).toISOString(),
    image_url: null,
    venue_area: 'Arcade Zone',
    is_featured: false,
    capacity: 64,
    attendee_count: 42,
    ticket_price: null,
    emoji: '🕹️',
  },
  {
    id: '4',
    title: 'Legend Night — Members Only',
    description: 'Exclusive event for Legend tier members. Private lounge, premium catering, and a surprise performance.',
    category: 'vip',
    starts_at: new Date(Date.now() + 72 * 3600000).toISOString(),
    ends_at: new Date(Date.now() + 76 * 3600000).toISOString(),
    image_url: null,
    venue_area: 'VIP Suite',
    is_featured: false,
    capacity: 50,
    attendee_count: 23,
    ticket_price: null,
    emoji: '👑',
  },
];

const CATEGORY_COLORS: Record<EventCategory, string> = {
  sports: '#1a6b3c',
  music: '#6B1A6B',
  tournament: Colors.electricPurple,
  vip: Colors.legendGold,
  special: Colors.neonPink,
};

function formatEventDate(dateStr: string): string {
  const d = new Date(dateStr);
  if (isToday(d)) return `Today · ${format(d, 'h:mm a')}`;
  if (isTomorrow(d)) return `Tomorrow · ${format(d, 'h:mm a')}`;
  return format(d, 'EEE, d MMM · h:mm a');
}

interface Props {
  navigation: any;
}

export function EventsScreen({ navigation }: Props) {
  const [saved, setSaved] = useState<Set<string>>(new Set());

  const toggleSave = (id: string) => {
    setSaved((prev) => {
      const next = new Set(prev);
      next.has(id) ? next.delete(id) : next.add(id);
      return next;
    });
  };

  const featured = MOCK_EVENTS.filter((e) => e.is_featured);
  const upcoming = MOCK_EVENTS.filter((e) => !e.is_featured);

  return (
    <View style={styles.container}>
      <LinearGradient colors={['#0A0A0A', '#111118']} style={styles.header}>
        <Text style={styles.title}>Events</Text>
        <Text style={styles.subtitle}>What's on at Triple777</Text>
      </LinearGradient>

      <ScrollView
        contentContainerStyle={styles.list}
        showsVerticalScrollIndicator={false}
      >
        {/* Featured */}
        {featured.length > 0 && (
          <>
            <Text style={styles.sectionTitle}>Featured</Text>
            {featured.map((event) => (
              <FeaturedEventCard
                key={event.id}
                event={event}
                isSaved={saved.has(event.id)}
                onSave={() => toggleSave(event.id)}
                onShare={() =>
                  Alert.alert('Share', `Check out: ${event.title} at Triple777!`)
                }
                onReminder={() =>
                  Alert.alert('Reminder Set', `We'll notify you before ${event.title}.`)
                }
              />
            ))}
          </>
        )}

        {/* Upcoming */}
        {upcoming.length > 0 && (
          <>
            <Text style={[styles.sectionTitle, { marginTop: 8 }]}>Upcoming</Text>
            {upcoming.map((event) => (
              <UpcomingEventCard
                key={event.id}
                event={event}
                isSaved={saved.has(event.id)}
                onSave={() => toggleSave(event.id)}
              />
            ))}
          </>
        )}

        <View style={{ height: 100 }} />
      </ScrollView>
    </View>
  );
}

function FeaturedEventCard({
  event,
  isSaved,
  onSave,
  onShare,
  onReminder,
}: {
  event: (typeof MOCK_EVENTS)[0];
  isSaved: boolean;
  onSave: () => void;
  onShare: () => void;
  onReminder: () => void;
}) {
  const color = CATEGORY_COLORS[event.category];
  const spotsLeft = event.capacity ? event.capacity - event.attendee_count : null;

  return (
    <LinearGradient
      colors={[color, `${color}88`]}
      start={{ x: 0, y: 0 }}
      end={{ x: 1, y: 1 }}
      style={styles.featuredCard}
    >
      <View style={styles.featuredTop}>
        <Text style={styles.featuredEmoji}>{event.emoji}</Text>
        <TouchableOpacity onPress={onSave} style={styles.saveBtn}>
          <Text style={styles.saveBtnText}>{isSaved ? '❤️' : '🤍'}</Text>
        </TouchableOpacity>
      </View>

      <Text style={styles.featuredCategory}>
        {event.category.toUpperCase()}
      </Text>
      <Text style={styles.featuredTitle}>{event.title}</Text>
      <Text style={styles.featuredDate}>{formatEventDate(event.starts_at)}</Text>
      <Text style={styles.featuredLocation}>📍 {event.venue_area}</Text>

      {spotsLeft !== null && spotsLeft < 60 && (
        <View style={styles.spotsBadge}>
          <Text style={styles.spotsText}>{spotsLeft} spots left</Text>
        </View>
      )}

      <View style={styles.featuredActions}>
        <TouchableOpacity style={styles.featuredActionBtn} onPress={onReminder}>
          <Text style={styles.featuredActionText}>🔔 Remind</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.featuredActionBtn} onPress={onShare}>
          <Text style={styles.featuredActionText}>↑ Share</Text>
        </TouchableOpacity>
      </View>
    </LinearGradient>
  );
}

function UpcomingEventCard({
  event,
  isSaved,
  onSave,
}: {
  event: (typeof MOCK_EVENTS)[0];
  isSaved: boolean;
  onSave: () => void;
}) {
  return (
    <GlowCard>
      <View style={styles.upcomingRow}>
        <View style={styles.upcomingEmoji}>
          <Text style={styles.upcomingEmojiText}>{event.emoji}</Text>
        </View>
        <View style={styles.upcomingInfo}>
          <Text style={styles.upcomingTitle}>{event.title}</Text>
          <Text style={styles.upcomingDate}>{formatEventDate(event.starts_at)}</Text>
          <Text style={styles.upcomingLocation}>📍 {event.venue_area}</Text>
        </View>
        <TouchableOpacity onPress={onSave} hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}>
          <Text style={{ fontSize: 20 }}>{isSaved ? '❤️' : '🤍'}</Text>
        </TouchableOpacity>
      </View>
    </GlowCard>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.darkBg },
  header: {
    paddingTop: 60,
    paddingHorizontal: Layout.screenPaddingH,
    paddingBottom: 20,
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
  },
  list: {
    padding: Layout.screenPaddingH,
    gap: 12,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: Colors.white,
    marginBottom: 4,
  },
  featuredCard: {
    borderRadius: Layout.cardRadius,
    padding: 20,
  },
  featuredTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 12,
  },
  featuredEmoji: { fontSize: 40 },
  saveBtn: { padding: 4 },
  saveBtnText: { fontSize: 22 },
  featuredCategory: {
    fontSize: 10,
    fontWeight: '800',
    color: 'rgba(255,255,255,0.7)',
    letterSpacing: 2,
    marginBottom: 6,
  },
  featuredTitle: {
    fontSize: 20,
    fontWeight: '800',
    color: Colors.white,
    marginBottom: 6,
  },
  featuredDate: {
    fontSize: 14,
    color: 'rgba(255,255,255,0.85)',
    fontWeight: '600',
    marginBottom: 4,
  },
  featuredLocation: {
    fontSize: 13,
    color: 'rgba(255,255,255,0.7)',
    marginBottom: 12,
  },
  spotsBadge: {
    backgroundColor: 'rgba(255,68,68,0.25)',
    borderRadius: 6,
    paddingHorizontal: 10,
    paddingVertical: 4,
    alignSelf: 'flex-start',
    borderWidth: 1,
    borderColor: Colors.error,
    marginBottom: 12,
  },
  spotsText: {
    fontSize: 11,
    fontWeight: '700',
    color: Colors.error,
  },
  featuredActions: {
    flexDirection: 'row',
    gap: 10,
  },
  featuredActionBtn: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.3)',
    borderRadius: 8,
    paddingVertical: 10,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.15)',
  },
  featuredActionText: {
    fontSize: 13,
    fontWeight: '600',
    color: Colors.white,
  },
  upcomingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  upcomingEmoji: {
    width: 48,
    height: 48,
    backgroundColor: Colors.gray700,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
  },
  upcomingEmojiText: { fontSize: 24 },
  upcomingInfo: { flex: 1, gap: 3 },
  upcomingTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: Colors.white,
  },
  upcomingDate: {
    fontSize: 12,
    color: Colors.neonPink,
    fontWeight: '600',
  },
  upcomingLocation: {
    fontSize: 11,
    color: Colors.gray400,
  },
});
