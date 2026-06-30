import React, { useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Share,
  Alert,
  Animated,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import QRCode from 'react-native-qrcode-svg';
import { Colors } from '../../constants/colors';
import { Layout } from '../../constants/layout';
import { TierBadge } from '../../components/ui/TierBadge';
import { NeonButton } from '../../components/ui/NeonButton';
import { useAuthStore } from '../../store/authStore';
import { TIER_LABELS, formatSpend, formatPoints } from '../../services/loyalty';

const CARD_GRADIENTS = {
  player: ['#1A1A2E', '#2A2A3E'] as [string, string],
  high_roller: ['#2D0A1A', '#4A0F2E'] as [string, string],
  legend: ['#2D2200', '#4A3800'] as [string, string],
};

const CARD_ACCENT = {
  player: Colors.tierPlayer,
  high_roller: Colors.tierHighRoller,
  legend: Colors.tierLegend,
};

interface Props {
  navigation: any;
}

export function MembershipCardScreen({ navigation }: Props) {
  const { member, isGuest } = useAuthStore();
  const flipAnim = useRef(new Animated.Value(0)).current;
  const [isFlipped, setIsFlipped] = React.useState(false);

  const flipCard = () => {
    Animated.spring(flipAnim, {
      toValue: isFlipped ? 0 : 1,
      tension: 60,
      friction: 8,
      useNativeDriver: true,
    }).start();
    setIsFlipped(!isFlipped);
  };

  const frontRotate = flipAnim.interpolate({
    inputRange: [0, 1],
    outputRange: ['0deg', '180deg'],
  });

  const backRotate = flipAnim.interpolate({
    inputRange: [0, 1],
    outputRange: ['180deg', '360deg'],
  });

  if (isGuest || !member) {
    return (
      <View style={[styles.container, styles.guestContainer]}>
        <Text style={styles.guestEmoji}>🪪</Text>
        <Text style={styles.guestTitle}>Digital Membership Card</Text>
        <Text style={styles.guestSubtitle}>
          Create a free account to get your digital membership card, earn points, and
          unlock exclusive rewards.
        </Text>
        <NeonButton
          label="Join Triple777 — It's Free"
          onPress={() => navigation.navigate('Login')}
          style={{ marginTop: 24 }}
        />
      </View>
    );
  }

  const tier = member.tier;
  const gradient = CARD_GRADIENTS[tier];
  const accent = CARD_ACCENT[tier];
  const qrData = JSON.stringify({
    memberId: member.id,
    memberNumber: member.member_number,
    tier: tier,
  });

  const handleShareCard = async () => {
    await Share.share({
      message: `My Triple777 membership: ${member.member_number} — ${TIER_LABELS[tier]} tier. Join me! Use code ${member.referral_code}`,
    });
  };

  const handleAddToWallet = () => {
    Alert.alert(
      'Add to Wallet',
      'Wallet integration requires Apple/Google Wallet pass configuration. Connect your pass issuer credentials to enable this feature.',
      [{ text: 'OK' }]
    );
  };

  return (
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
      <LinearGradient colors={['#0A0A0A', '#111118']} style={styles.headerBg}>
        <Text style={styles.screenTitle}>Membership Card</Text>
        <Text style={styles.screenSub}>Tap card to see QR code</Text>
      </LinearGradient>

      {/* Card - Flip animation */}
      <View style={styles.cardWrapper}>
        <TouchableOpacity onPress={flipCard} activeOpacity={1}>
          {/* Front */}
          <Animated.View
            style={[
              styles.card,
              { transform: [{ rotateY: frontRotate }] },
              isFlipped && styles.cardHidden,
            ]}
          >
            <LinearGradient colors={gradient} style={styles.cardInner}>
              {/* Card header */}
              <View style={styles.cardHeader}>
                <View>
                  <Text style={styles.cardBrand}>TRIPLE</Text>
                  <Text style={styles.card777}>777</Text>
                </View>
                <TierBadge tier={tier} size="md" />
              </View>

              {/* Decorative chip */}
              <View style={[styles.chip, { backgroundColor: accent }]} />

              {/* Member details */}
              <View style={styles.cardFooter}>
                <View>
                  <Text style={styles.cardNameLabel}>MEMBER NAME</Text>
                  <Text style={styles.cardName}>{member.full_name.toUpperCase()}</Text>
                </View>
                <View style={styles.cardRight}>
                  <Text style={styles.cardNameLabel}>MEMBER NO.</Text>
                  <Text style={[styles.cardNumber, { color: accent }]}>
                    {member.member_number}
                  </Text>
                </View>
              </View>

              {/* Neon strip */}
              <View style={[styles.cardStrip, { backgroundColor: accent }]} />
            </LinearGradient>
          </Animated.View>

          {/* Back (QR) */}
          <Animated.View
            style={[
              styles.card,
              styles.cardBack,
              { transform: [{ rotateY: backRotate }] },
              !isFlipped && styles.cardHidden,
            ]}
          >
            <LinearGradient colors={gradient} style={[styles.cardInner, styles.cardBackInner]}>
              <Text style={styles.qrLabel}>SCAN TO CHECK IN</Text>
              <View style={styles.qrContainer}>
                <QRCode
                  value={qrData}
                  size={160}
                  color={Colors.white}
                  backgroundColor="transparent"
                />
              </View>
              <Text style={[styles.qrMemberNum, { color: accent }]}>
                {member.member_number}
              </Text>
              <Text style={styles.qrTier}>{TIER_LABELS[tier].toUpperCase()}</Text>
            </LinearGradient>
          </Animated.View>
        </TouchableOpacity>
      </View>

      {/* Stats below card */}
      <View style={styles.statsSection}>
        <View style={styles.statRow}>
          <StatBlock label="Total Points" value={formatPoints(member.total_points)} />
          <StatBlock label="Total Spend" value={formatSpend(member.total_spend)} />
        </View>
        <View style={styles.statRow}>
          <StatBlock label="Arcade Credits" value={`${member.arcade_credits}`} />
          <StatBlock label="Total Visits" value={`${member.visit_count}`} />
        </View>
        <View style={styles.statRow}>
          <StatBlock label="Member Since" value={new Date(member.member_since).getFullYear().toString()} />
          <StatBlock label="Referral Code" value={member.referral_code} accent />
        </View>
      </View>

      {/* Wallet Buttons */}
      <View style={styles.walletSection}>
        <NeonButton
          label="Add to Apple Wallet"
          onPress={handleAddToWallet}
          variant="secondary"
          style={{ marginBottom: 12 }}
        />
        <NeonButton
          label="Add to Google Wallet"
          onPress={handleAddToWallet}
          variant="secondary"
        />
      </View>

      {/* Share */}
      <TouchableOpacity style={styles.shareBtn} onPress={handleShareCard}>
        <Text style={styles.shareBtnText}>↑ Share My Card</Text>
      </TouchableOpacity>

      <View style={{ height: 100 }} />
    </ScrollView>
  );
}

function StatBlock({
  label,
  value,
  accent = false,
}: {
  label: string;
  value: string;
  accent?: boolean;
}) {
  return (
    <View style={statStyles.block}>
      <Text style={statStyles.label}>{label}</Text>
      <Text style={[statStyles.value, accent && { color: Colors.neonPink }]}>
        {value}
      </Text>
    </View>
  );
}

const statStyles = StyleSheet.create({
  block: {
    flex: 1,
    backgroundColor: Colors.cardBg,
    borderRadius: 12,
    padding: 14,
    borderWidth: 1,
    borderColor: Colors.gray700,
  },
  label: {
    fontSize: 11,
    color: Colors.gray500,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    marginBottom: 4,
  },
  value: {
    fontSize: 18,
    fontWeight: '700',
    color: Colors.white,
  },
});

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.darkBg,
  },
  guestContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    padding: Layout.screenPaddingH,
  },
  guestEmoji: { fontSize: 60, marginBottom: 16 },
  guestTitle: {
    fontSize: 22,
    fontWeight: '700',
    color: Colors.white,
    marginBottom: 12,
    textAlign: 'center',
  },
  guestSubtitle: {
    fontSize: 14,
    color: Colors.gray400,
    textAlign: 'center',
    lineHeight: 22,
  },
  headerBg: {
    paddingTop: 60,
    paddingBottom: 16,
    paddingHorizontal: Layout.screenPaddingH,
  },
  screenTitle: {
    fontSize: 26,
    fontWeight: '800',
    color: Colors.white,
    marginBottom: 4,
  },
  screenSub: {
    fontSize: 13,
    color: Colors.gray400,
  },
  cardWrapper: {
    paddingHorizontal: Layout.screenPaddingH,
    paddingVertical: 24,
    alignItems: 'center',
  },
  card: {
    width: Layout.window.width - Layout.screenPaddingH * 2,
    height: 220,
    borderRadius: 20,
    overflow: 'hidden',
    backfaceVisibility: 'hidden',
  },
  cardHidden: {
    position: 'absolute',
  },
  cardBack: {
    position: 'absolute',
    top: 0,
    left: 0,
  },
  cardInner: {
    flex: 1,
    padding: 20,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.1)',
  },
  cardBackInner: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  cardBrand: {
    fontSize: 10,
    fontWeight: '700',
    color: 'rgba(255,255,255,0.6)',
    letterSpacing: 4,
  },
  card777: {
    fontSize: 32,
    fontWeight: '900',
    color: Colors.white,
    letterSpacing: -2,
  },
  chip: {
    width: 40,
    height: 30,
    borderRadius: 5,
    marginTop: 20,
    opacity: 0.8,
  },
  cardFooter: {
    position: 'absolute',
    bottom: 20,
    left: 20,
    right: 20,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-end',
  },
  cardNameLabel: {
    fontSize: 9,
    color: 'rgba(255,255,255,0.5)',
    letterSpacing: 1,
    marginBottom: 3,
  },
  cardName: {
    fontSize: 14,
    fontWeight: '700',
    color: Colors.white,
    letterSpacing: 1,
  },
  cardRight: { alignItems: 'flex-end' },
  cardNumber: {
    fontSize: 13,
    fontWeight: '800',
    letterSpacing: 1,
  },
  cardStrip: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    height: 4,
    borderBottomLeftRadius: 20,
    borderBottomRightRadius: 20,
    opacity: 0.8,
  },
  qrLabel: {
    fontSize: 10,
    color: Colors.gray400,
    letterSpacing: 2,
    marginBottom: 12,
    textTransform: 'uppercase',
  },
  qrContainer: {
    padding: 12,
    backgroundColor: 'rgba(255,255,255,0.05)',
    borderRadius: 12,
  },
  qrMemberNum: {
    fontSize: 14,
    fontWeight: '800',
    marginTop: 12,
    letterSpacing: 1,
  },
  qrTier: {
    fontSize: 10,
    color: Colors.gray400,
    letterSpacing: 2,
    marginTop: 4,
  },
  statsSection: {
    paddingHorizontal: Layout.screenPaddingH,
    gap: 10,
  },
  statRow: {
    flexDirection: 'row',
    gap: 10,
  },
  walletSection: {
    paddingHorizontal: Layout.screenPaddingH,
    marginTop: 24,
  },
  shareBtn: {
    marginTop: 16,
    marginHorizontal: Layout.screenPaddingH,
    alignItems: 'center',
    paddingVertical: 14,
  },
  shareBtnText: {
    color: Colors.gray400,
    fontSize: 14,
    fontWeight: '500',
  },
});
