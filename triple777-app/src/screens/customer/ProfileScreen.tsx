import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
  Switch,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Colors } from '../../constants/colors';
import { Layout } from '../../constants/layout';
import { TierBadge } from '../../components/ui/TierBadge';
import { GlowCard } from '../../components/ui/GlowCard';
import { NeonButton } from '../../components/ui/NeonButton';
import { useAuthStore } from '../../store/authStore';
import { formatSpend, TIER_COLORS } from '../../services/loyalty';

const MENU_SECTIONS = [
  {
    title: 'Account',
    items: [
      { icon: '🎂', label: 'Birthday', action: 'birthday' },
      { icon: '🔗', label: 'Referral Program', action: 'referral' },
      { icon: '📋', label: 'Reward History', action: 'history' },
      { icon: '📊', label: 'Visit History', action: 'visits' },
    ],
  },
  {
    title: 'Preferences',
    items: [
      { icon: '🌐', label: 'Language', action: 'language', value: 'English' },
      { icon: '🔔', label: 'Notifications', action: 'notifications' },
    ],
  },
  {
    title: 'Support',
    items: [
      { icon: '💬', label: 'Contact Support', action: 'support' },
      { icon: '📄', label: 'Terms of Service', action: 'terms' },
      { icon: '🔒', label: 'Privacy Policy', action: 'privacy' },
    ],
  },
];

interface Props {
  navigation: any;
}

export function ProfileScreen({ navigation }: Props) {
  const { member, isGuest, signOut } = useAuthStore();
  const [darkMode, setDarkMode] = React.useState(true);

  const handleAction = (action: string) => {
    switch (action) {
      case 'referral':
        Alert.alert(
          'Referral Program',
          `Share your code: ${member?.referral_code ?? 'N/A'}\n\nWhen a friend joins and visits, you both earn bonus points.`
        );
        break;
      case 'history':
      case 'visits':
        Alert.alert('Coming Soon', 'Detailed history will be available in the next update.');
        break;
      case 'support':
        Alert.alert('Support', 'Email: support@triple777dubai.com\nWhatsApp: +971 XX XXX XXXX');
        break;
      default:
        Alert.alert(action, 'This feature is coming soon.');
    }
  };

  const handleSignOut = () => {
    Alert.alert('Sign Out', 'Are you sure you want to sign out?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Sign Out',
        style: 'destructive',
        onPress: signOut,
      },
    ]);
  };

  if (isGuest || !member) {
    return (
      <View style={[styles.container, styles.guestContainer]}>
        <Text style={styles.guestEmoji}>👤</Text>
        <Text style={styles.guestTitle}>Your Profile</Text>
        <Text style={styles.guestSubtitle}>
          Sign in to view your profile, track your rewards, and manage your membership.
        </Text>
        <NeonButton
          label="Sign In / Join Free"
          onPress={() => navigation.navigate('Login')}
          style={{ marginTop: 24 }}
        />
      </View>
    );
  }

  const tierColor = TIER_COLORS[member.tier];

  return (
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
      {/* Profile Header */}
      <LinearGradient
        colors={['#0A0A0A', '#1A0A1A']}
        style={styles.profileHeader}
      >
        {/* Avatar */}
        <View style={[styles.avatar, { borderColor: tierColor }]}>
          <Text style={styles.avatarText}>
            {member.full_name.charAt(0).toUpperCase()}
          </Text>
        </View>

        <Text style={styles.memberName}>{member.full_name}</Text>
        <Text style={styles.memberPhone}>{member.phone}</Text>
        <TierBadge tier={member.tier} size="md" />

        <Text style={styles.memberSince}>
          Member since {new Date(member.member_since).getFullYear()}
        </Text>
      </LinearGradient>

      {/* Quick Stats */}
      <View style={styles.statsRow}>
        <StatBlock label="Total Spend" value={formatSpend(member.total_spend)} />
        <StatBlock label="Visits" value={`${member.visit_count}`} />
        <StatBlock label="Points" value={`${member.total_points.toLocaleString()}`} />
      </View>

      {/* Referral Code */}
      <View style={styles.section}>
        <GlowCard glowColor={Colors.glowPink}>
          <Text style={styles.refLabel}>YOUR REFERRAL CODE</Text>
          <TouchableOpacity
            onPress={() => Alert.alert('Copied!', `Referral code: ${member.referral_code}`)}
          >
            <Text style={styles.refCode}>{member.referral_code}</Text>
          </TouchableOpacity>
          <Text style={styles.refDesc}>
            Share this code with friends. When they join and visit, you both earn 500 bonus points.
          </Text>
        </GlowCard>
      </View>

      {/* Menu Sections */}
      {MENU_SECTIONS.map((section) => (
        <View key={section.title} style={styles.section}>
          <Text style={styles.sectionTitle}>{section.title}</Text>
          <View style={styles.menuGroup}>
            {section.items.map((item, index) => (
              <React.Fragment key={item.action}>
                <TouchableOpacity
                  style={styles.menuItem}
                  onPress={() => handleAction(item.action)}
                >
                  <Text style={styles.menuIcon}>{item.icon}</Text>
                  <Text style={styles.menuLabel}>{item.label}</Text>
                  {item.value ? (
                    <Text style={styles.menuValue}>{item.value}</Text>
                  ) : null}
                  {item.action === 'dark_mode' ? (
                    <Switch
                      value={darkMode}
                      onValueChange={setDarkMode}
                      trackColor={{ false: Colors.gray700, true: Colors.neonPink }}
                      thumbColor={Colors.white}
                    />
                  ) : (
                    <Text style={styles.menuChevron}>›</Text>
                  )}
                </TouchableOpacity>
                {index < section.items.length - 1 && (
                  <View style={styles.menuDivider} />
                )}
              </React.Fragment>
            ))}
          </View>
        </View>
      ))}

      {/* Sign Out */}
      <View style={[styles.section, { marginBottom: 8 }]}>
        <NeonButton
          label="Sign Out"
          onPress={handleSignOut}
          variant="ghost"
        />
      </View>

      <Text style={styles.versionText}>Triple777 Super App v1.0.0</Text>

      <View style={{ height: 100 }} />
    </ScrollView>
  );
}

function StatBlock({ label, value }: { label: string; value: string }) {
  return (
    <View style={statStyles.block}>
      <Text style={statStyles.value}>{value}</Text>
      <Text style={statStyles.label}>{label}</Text>
    </View>
  );
}

const statStyles = StyleSheet.create({
  block: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: 16,
    backgroundColor: Colors.cardBg,
    borderWidth: 1,
    borderColor: Colors.gray700,
  },
  value: {
    fontSize: 16,
    fontWeight: '800',
    color: Colors.white,
    marginBottom: 3,
  },
  label: {
    fontSize: 10,
    color: Colors.gray500,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
});

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.darkBg },
  guestContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    flex: 1,
    padding: Layout.screenPaddingH,
  },
  guestEmoji: { fontSize: 60, marginBottom: 16 },
  guestTitle: {
    fontSize: 22,
    fontWeight: '700',
    color: Colors.white,
    marginBottom: 12,
  },
  guestSubtitle: {
    fontSize: 14,
    color: Colors.gray400,
    textAlign: 'center',
    lineHeight: 22,
  },
  profileHeader: {
    paddingTop: 80,
    paddingBottom: 28,
    alignItems: 'center',
    gap: 8,
  },
  avatar: {
    width: 84,
    height: 84,
    borderRadius: 42,
    backgroundColor: Colors.gray700,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 3,
    marginBottom: 4,
  },
  avatarText: {
    fontSize: 36,
    fontWeight: '900',
    color: Colors.white,
  },
  memberName: {
    fontSize: 22,
    fontWeight: '800',
    color: Colors.white,
  },
  memberPhone: {
    fontSize: 14,
    color: Colors.gray400,
  },
  memberSince: {
    fontSize: 12,
    color: Colors.gray500,
    marginTop: 4,
  },
  statsRow: {
    flexDirection: 'row',
    borderTopWidth: 1,
    borderBottomWidth: 1,
    borderColor: Colors.gray700,
  },
  section: {
    paddingHorizontal: Layout.screenPaddingH,
    paddingTop: 24,
  },
  sectionTitle: {
    fontSize: 12,
    fontWeight: '700',
    color: Colors.gray500,
    textTransform: 'uppercase',
    letterSpacing: 1,
    marginBottom: 10,
  },
  refLabel: {
    fontSize: 10,
    fontWeight: '700',
    color: Colors.gray500,
    letterSpacing: 1.5,
    textTransform: 'uppercase',
    marginBottom: 8,
  },
  refCode: {
    fontSize: 26,
    fontWeight: '900',
    color: Colors.neonPink,
    letterSpacing: 3,
    marginBottom: 8,
  },
  refDesc: {
    fontSize: 12,
    color: Colors.gray400,
    lineHeight: 18,
  },
  menuGroup: {
    backgroundColor: Colors.cardBg,
    borderRadius: Layout.cardRadius,
    borderWidth: 1,
    borderColor: Colors.gray700,
    overflow: 'hidden',
  },
  menuItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 14,
    gap: 12,
  },
  menuIcon: { fontSize: 18, width: 28 },
  menuLabel: {
    flex: 1,
    fontSize: 14,
    fontWeight: '500',
    color: Colors.white,
  },
  menuValue: {
    fontSize: 13,
    color: Colors.gray400,
    marginRight: 4,
  },
  menuChevron: {
    fontSize: 20,
    color: Colors.gray500,
  },
  menuDivider: {
    height: 1,
    backgroundColor: Colors.gray800,
    marginLeft: 56,
  },
  versionText: {
    textAlign: 'center',
    fontSize: 11,
    color: Colors.gray600,
    paddingVertical: 8,
  },
});
