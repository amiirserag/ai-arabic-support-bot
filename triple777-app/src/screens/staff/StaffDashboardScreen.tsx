import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  RefreshControl,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Colors } from '../../constants/colors';
import { Layout } from '../../constants/layout';
import { GlowCard } from '../../components/ui/GlowCard';
import { useAuthStore } from '../../store/authStore';

// Mock live dashboard data
const DASHBOARD_DATA = {
  todayRevenue: 14800,
  todayMembers: 87,
  todayScans: 142,
  rewardsRedeemed: 23,
  newMembers: 14,
  vipGuests: 6,
  revenueChange: '+18%',
  membersChange: '+12%',
};

const RECENT_ACTIVITY = [
  { time: '9:42 PM', action: 'T777001 — Ahmed K. scanned in', type: 'scan' },
  { time: '9:38 PM', action: 'T777102 — Reward redeemed: Free Bowl Game', type: 'reward' },
  { time: '9:31 PM', action: 'T777089 — Upgraded to High Roller', type: 'tier' },
  { time: '9:25 PM', action: 'T777334 — New member registered', type: 'new' },
  { time: '9:17 PM', action: 'T777001 — AED 450 spend added', type: 'spend' },
];

const ACTION_TYPE_COLOR = {
  scan: Colors.info,
  reward: Colors.legendGold,
  tier: Colors.neonPink,
  new: Colors.success,
  spend: Colors.electricPurple,
};

interface Props {
  navigation: any;
}

export function StaffDashboardScreen({ navigation }: Props) {
  const { member } = useAuthStore();
  const [refreshing, setRefreshing] = React.useState(false);

  const onRefresh = async () => {
    setRefreshing(true);
    await new Promise((r) => setTimeout(r, 1000));
    setRefreshing(false);
  };

  return (
    <View style={styles.container}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={Colors.neonPink} />
        }
      >
        {/* Staff Header */}
        <LinearGradient colors={['#0A0016', '#0A000A']} style={styles.header}>
          <View style={styles.headerRow}>
            <View>
              <Text style={styles.staffLabel}>STAFF PORTAL</Text>
              <Text style={styles.staffName}>{member?.full_name ?? 'Staff'}</Text>
            </View>
            <View style={styles.liveDot}>
              <View style={styles.liveDotInner} />
              <Text style={styles.liveText}>LIVE</Text>
            </View>
          </View>
        </LinearGradient>

        {/* Quick Actions */}
        <View style={styles.quickActions}>
          <TouchableOpacity
            style={styles.primaryAction}
            onPress={() => navigation.navigate('QRScanner')}
          >
            <LinearGradient
              colors={[Colors.neonPink, Colors.electricPurple]}
              style={styles.primaryActionGrad}
            >
              <Text style={styles.primaryActionIcon}>📷</Text>
              <Text style={styles.primaryActionLabel}>Scan QR Code</Text>
              <Text style={styles.primaryActionSub}>Check in member</Text>
            </LinearGradient>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.secondaryAction}
            onPress={() => navigation.navigate('MemberLookup')}
          >
            <Text style={styles.secondaryActionIcon}>🔍</Text>
            <Text style={styles.secondaryActionLabel}>Member Lookup</Text>
          </TouchableOpacity>
        </View>

        {/* Today's Stats */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Today's Overview</Text>
          <View style={styles.statsGrid}>
            <StatCard
              label="Revenue"
              value={`AED ${DASHBOARD_DATA.todayRevenue.toLocaleString()}`}
              change={DASHBOARD_DATA.revenueChange}
              icon="💰"
            />
            <StatCard
              label="Members In"
              value={`${DASHBOARD_DATA.todayMembers}`}
              change={DASHBOARD_DATA.membersChange}
              icon="👥"
            />
            <StatCard label="QR Scans" value={`${DASHBOARD_DATA.todayScans}`} icon="📷" />
            <StatCard label="Rewards" value={`${DASHBOARD_DATA.rewardsRedeemed}`} icon="🎁" />
            <StatCard label="New Members" value={`${DASHBOARD_DATA.newMembers}`} icon="✨" />
            <StatCard label="VIP Guests" value={`${DASHBOARD_DATA.vipGuests}`} icon="👑" />
          </View>
        </View>

        {/* Recent Activity */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Recent Activity</Text>
          <GlowCard>
            {RECENT_ACTIVITY.map((item, index) => (
              <React.Fragment key={index}>
                <View style={styles.activityRow}>
                  <View
                    style={[
                      styles.activityDot,
                      { backgroundColor: ACTION_TYPE_COLOR[item.type as keyof typeof ACTION_TYPE_COLOR] },
                    ]}
                  />
                  <View style={styles.activityContent}>
                    <Text style={styles.activityText}>{item.action}</Text>
                    <Text style={styles.activityTime}>{item.time}</Text>
                  </View>
                </View>
                {index < RECENT_ACTIVITY.length - 1 && (
                  <View style={styles.activityDivider} />
                )}
              </React.Fragment>
            ))}
          </GlowCard>
        </View>

        <View style={{ height: 100 }} />
      </ScrollView>
    </View>
  );
}

function StatCard({
  label,
  value,
  change,
  icon,
}: {
  label: string;
  value: string;
  change?: string;
  icon: string;
}) {
  return (
    <View style={statStyles.card}>
      <Text style={statStyles.icon}>{icon}</Text>
      <Text style={statStyles.value}>{value}</Text>
      <Text style={statStyles.label}>{label}</Text>
      {change && (
        <Text style={[statStyles.change, change.startsWith('+') && { color: Colors.success }]}>
          {change}
        </Text>
      )}
    </View>
  );
}

const statStyles = StyleSheet.create({
  card: {
    width: (Layout.window.width - Layout.screenPaddingH * 2 - 10) / 2,
    backgroundColor: Colors.cardBg,
    borderRadius: 12,
    padding: 14,
    borderWidth: 1,
    borderColor: Colors.gray700,
    gap: 4,
  },
  icon: { fontSize: 22, marginBottom: 2 },
  value: {
    fontSize: 20,
    fontWeight: '800',
    color: Colors.white,
  },
  label: {
    fontSize: 11,
    color: Colors.gray400,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  change: {
    fontSize: 12,
    fontWeight: '700',
    color: Colors.gray400,
  },
});

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.darkBg },
  header: {
    paddingTop: 60,
    paddingHorizontal: Layout.screenPaddingH,
    paddingBottom: 20,
  },
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-end',
  },
  staffLabel: {
    fontSize: 10,
    fontWeight: '800',
    color: Colors.neonPink,
    letterSpacing: 2,
    marginBottom: 4,
  },
  staffName: {
    fontSize: 22,
    fontWeight: '700',
    color: Colors.white,
  },
  liveDot: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: `${Colors.error}20`,
    borderRadius: 100,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderWidth: 1,
    borderColor: Colors.error,
  },
  liveDotInner: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: Colors.error,
  },
  liveText: {
    fontSize: 11,
    fontWeight: '800',
    color: Colors.error,
    letterSpacing: 1,
  },
  quickActions: {
    flexDirection: 'row',
    paddingHorizontal: Layout.screenPaddingH,
    paddingTop: 20,
    gap: 10,
  },
  primaryAction: {
    flex: 2,
    borderRadius: Layout.cardRadius,
    overflow: 'hidden',
  },
  primaryActionGrad: {
    padding: 16,
    gap: 4,
  },
  primaryActionIcon: { fontSize: 28 },
  primaryActionLabel: {
    fontSize: 16,
    fontWeight: '800',
    color: Colors.white,
  },
  primaryActionSub: {
    fontSize: 12,
    color: 'rgba(255,255,255,0.7)',
  },
  secondaryAction: {
    flex: 1,
    backgroundColor: Colors.cardBg,
    borderRadius: Layout.cardRadius,
    padding: 16,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    borderWidth: 1,
    borderColor: Colors.gray700,
  },
  secondaryActionIcon: { fontSize: 28 },
  secondaryActionLabel: {
    fontSize: 12,
    fontWeight: '600',
    color: Colors.gray200,
    textAlign: 'center',
  },
  section: {
    paddingHorizontal: Layout.screenPaddingH,
    paddingTop: 24,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: Colors.white,
    marginBottom: 12,
  },
  statsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },
  activityRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 12,
    paddingVertical: 10,
  },
  activityDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    marginTop: 4,
    flexShrink: 0,
  },
  activityContent: { flex: 1 },
  activityText: {
    fontSize: 13,
    color: Colors.gray200,
    fontWeight: '500',
  },
  activityTime: {
    fontSize: 11,
    color: Colors.gray500,
    marginTop: 2,
  },
  activityDivider: {
    height: 1,
    backgroundColor: Colors.gray800,
    marginLeft: 20,
  },
});
