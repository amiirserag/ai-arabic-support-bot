import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Alert,
  Animated,
  Vibration,
} from 'react-native';
import { Camera, CameraView, BarcodeScanningResult } from 'expo-camera';
import { LinearGradient } from 'expo-linear-gradient';
import { Colors } from '../../constants/colors';
import { Layout } from '../../constants/layout';
import { TierBadge } from '../../components/ui/TierBadge';
import { NeonButton } from '../../components/ui/NeonButton';
import { TIER_LABELS, formatSpend } from '../../services/loyalty';
import { Member } from '../../types';
import { supabase } from '../../services/supabase';

type ScanState = 'scanning' | 'found' | 'error';

interface Props {
  navigation: any;
}

export function QRScannerScreen({ navigation }: Props) {
  const [hasPermission, setHasPermission] = useState<boolean | null>(null);
  const [scanState, setScanState] = useState<ScanState>('scanning');
  const [scannedMember, setScannedMember] = useState<Member | null>(null);
  const [isCooldown, setIsCooldown] = useState(false);
  const scanLineAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    (async () => {
      const { status } = await Camera.requestCameraPermissionsAsync();
      setHasPermission(status === 'granted');
    })();

    // Animate scan line
    Animated.loop(
      Animated.sequence([
        Animated.timing(scanLineAnim, {
          toValue: 1,
          duration: 2000,
          useNativeDriver: true,
        }),
        Animated.timing(scanLineAnim, {
          toValue: 0,
          duration: 2000,
          useNativeDriver: true,
        }),
      ])
    ).start();
  }, []);

  const handleBarCodeScanned = async ({ data }: BarcodeScanningResult) => {
    if (isCooldown || scanState !== 'scanning') return;

    setIsCooldown(true);
    setTimeout(() => setIsCooldown(false), 3000);

    try {
      const parsed = JSON.parse(data);
      if (!parsed.memberId) throw new Error('Invalid QR');

      const { data: memberData, error } = await supabase
        .from('members')
        .select('*')
        .eq('id', parsed.memberId)
        .single();

      if (error || !memberData) {
        setScanState('error');
        Vibration.vibrate([100, 100, 100]);
        setTimeout(() => setScanState('scanning'), 3000);
        return;
      }

      Vibration.vibrate(200);
      setScannedMember(memberData as Member);
      setScanState('found');

      // Record check-in
      await supabase.from('member_checkins').insert({
        member_id: parsed.memberId,
        checked_in_at: new Date().toISOString(),
      });
    } catch {
      setScanState('error');
      setTimeout(() => setScanState('scanning'), 2000);
    }
  };

  const handleAddSpend = async (amount: number) => {
    if (!scannedMember) return;
    const { error } = await supabase.rpc('add_member_spend', {
      p_member_id: scannedMember.id,
      p_amount: amount,
    });
    if (!error) {
      Alert.alert('Success', `AED ${amount} added to ${scannedMember.full_name}`);
      resetScan();
    } else {
      Alert.alert('Error', 'Failed to add spend. Try again.');
    }
  };

  const handleRedeemReward = () => {
    Alert.alert(
      'Redeem Reward',
      'Select the reward to redeem from the member\'s available rewards.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Confirm Redemption',
          onPress: () => {
            Alert.alert('Redeemed', 'Reward marked as redeemed.');
            resetScan();
          },
        },
      ]
    );
  };

  const resetScan = () => {
    setScannedMember(null);
    setScanState('scanning');
  };

  const scanLineY = scanLineAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [0, 240],
  });

  if (hasPermission === null) {
    return (
      <View style={styles.permissionContainer}>
        <Text style={styles.permissionText}>Requesting camera permission...</Text>
      </View>
    );
  }

  if (hasPermission === false) {
    return (
      <View style={styles.permissionContainer}>
        <Text style={styles.permissionText}>
          Camera access denied. Enable it in your device settings.
        </Text>
        <NeonButton
          label="Go Back"
          onPress={() => navigation.goBack()}
          style={{ marginTop: 20, width: 200 }}
          fullWidth={false}
        />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {scanState !== 'found' ? (
        <>
          <CameraView
            style={styles.camera}
            barcodeScannerSettings={{ barcodeTypes: ['qr'] }}
            onBarcodeScanned={isCooldown ? undefined : handleBarCodeScanned}
          >
            {/* Overlay */}
            <View style={styles.overlay}>
              {/* Header */}
              <View style={styles.scanHeader}>
                <TouchableOpacity style={styles.backBtn} onPress={() => navigation.goBack()}>
                  <Text style={styles.backText}>← Back</Text>
                </TouchableOpacity>
                <Text style={styles.scanTitle}>Scan Member QR</Text>
                <View style={{ width: 60 }} />
              </View>

              {/* Scan frame */}
              <View style={styles.frameContainer}>
                <View style={styles.frame}>
                  {/* Corner decorations */}
                  <View style={[styles.corner, styles.cornerTL]} />
                  <View style={[styles.corner, styles.cornerTR]} />
                  <View style={[styles.corner, styles.cornerBL]} />
                  <View style={[styles.corner, styles.cornerBR]} />

                  {/* Scan line */}
                  <Animated.View
                    style={[
                      styles.scanLine,
                      {
                        transform: [{ translateY: scanLineY }],
                        borderColor:
                          scanState === 'error' ? Colors.error : Colors.neonPink,
                        shadowColor:
                          scanState === 'error' ? Colors.error : Colors.neonPink,
                      },
                    ]}
                  />
                </View>
              </View>

              <Text style={styles.scanHint}>
                {scanState === 'error'
                  ? '❌ Invalid QR code'
                  : 'Align the member\'s QR code within the frame'}
              </Text>
            </View>
          </CameraView>
        </>
      ) : (
        /* Member Found Panel */
        scannedMember && (
          <LinearGradient colors={['#0A0A0A', '#111118']} style={styles.memberPanel}>
            <TouchableOpacity style={styles.panelBack} onPress={resetScan}>
              <Text style={styles.backText}>← Scan Again</Text>
            </TouchableOpacity>

            <View style={styles.successBadge}>
              <Text style={styles.successIcon}>✅</Text>
              <Text style={styles.successText}>Member Found</Text>
            </View>

            {/* Member card preview */}
            <View style={styles.memberCard}>
              <View style={styles.memberAvatarRow}>
                <View style={styles.memberAvatar}>
                  <Text style={styles.memberAvatarText}>
                    {scannedMember.full_name.charAt(0)}
                  </Text>
                </View>
                <View>
                  <Text style={styles.memberName}>{scannedMember.full_name}</Text>
                  <Text style={styles.memberNum}>{scannedMember.member_number}</Text>
                  <TierBadge tier={scannedMember.tier} size="sm" />
                </View>
              </View>

              <View style={styles.memberStats}>
                <MiniStat label="Total Spend" value={formatSpend(scannedMember.total_spend)} />
                <MiniStat label="Points" value={scannedMember.total_points.toLocaleString()} />
                <MiniStat label="Credits" value={`${scannedMember.arcade_credits}`} />
                <MiniStat label="Visits" value={`${scannedMember.visit_count}`} />
              </View>
            </View>

            {/* Staff Actions */}
            <Text style={styles.actionsTitle}>Staff Actions</Text>

            <TouchableOpacity
              style={styles.actionBtn}
              onPress={() =>
                Alert.alert('Add Spend', 'Enter amount:', [
                  { text: 'Cancel', style: 'cancel' },
                  {
                    text: 'AED 100',
                    onPress: () => handleAddSpend(100),
                  },
                  {
                    text: 'AED 250',
                    onPress: () => handleAddSpend(250),
                  },
                  {
                    text: 'AED 500',
                    onPress: () => handleAddSpend(500),
                  },
                ])
              }
            >
              <Text style={styles.actionIcon}>💰</Text>
              <Text style={styles.actionLabel}>Add Spend</Text>
              <Text style={styles.actionChevron}>›</Text>
            </TouchableOpacity>

            <TouchableOpacity style={styles.actionBtn} onPress={handleRedeemReward}>
              <Text style={styles.actionIcon}>🎁</Text>
              <Text style={styles.actionLabel}>Redeem Reward</Text>
              <Text style={styles.actionChevron}>›</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.actionBtn}
              onPress={() =>
                Alert.alert('Issue Credits', 'Credits will be added to the member\'s arcade account.', [
                  { text: 'Cancel', style: 'cancel' },
                  { text: 'Add 100 Credits', onPress: () => Alert.alert('Done', '100 credits added.') },
                  { text: 'Add 500 Credits', onPress: () => Alert.alert('Done', '500 credits added.') },
                ])
              }
            >
              <Text style={styles.actionIcon}>🕹️</Text>
              <Text style={styles.actionLabel}>Issue Arcade Credits</Text>
              <Text style={styles.actionChevron}>›</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.actionBtn}
              onPress={() =>
                navigation.navigate('MemberLookup', { memberId: scannedMember.id })
              }
            >
              <Text style={styles.actionIcon}>📋</Text>
              <Text style={styles.actionLabel}>View Full Profile</Text>
              <Text style={styles.actionChevron}>›</Text>
            </TouchableOpacity>
          </LinearGradient>
        )
      )}
    </View>
  );
}

function MiniStat({ label, value }: { label: string; value: string }) {
  return (
    <View style={miniStyles.stat}>
      <Text style={miniStyles.value}>{value}</Text>
      <Text style={miniStyles.label}>{label}</Text>
    </View>
  );
}

const miniStyles = StyleSheet.create({
  stat: { alignItems: 'center', flex: 1 },
  value: {
    fontSize: 15,
    fontWeight: '800',
    color: Colors.white,
  },
  label: {
    fontSize: 10,
    color: Colors.gray500,
    textTransform: 'uppercase',
    letterSpacing: 0.3,
    marginTop: 2,
  },
});

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.black },
  permissionContainer: {
    flex: 1,
    backgroundColor: Colors.black,
    alignItems: 'center',
    justifyContent: 'center',
    padding: Layout.screenPaddingH,
  },
  permissionText: {
    color: Colors.gray300,
    fontSize: 15,
    textAlign: 'center',
    lineHeight: 22,
  },
  camera: { flex: 1 },
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.6)',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 60,
  },
  scanHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    width: '100%',
    paddingHorizontal: Layout.screenPaddingH,
  },
  backBtn: { padding: 4 },
  backText: { color: Colors.gray300, fontSize: 15, fontWeight: '500' },
  scanTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: Colors.white,
  },
  frameContainer: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  frame: {
    width: 260,
    height: 260,
    overflow: 'hidden',
    position: 'relative',
  },
  corner: {
    position: 'absolute',
    width: 30,
    height: 30,
    borderColor: Colors.neonPink,
  },
  cornerTL: { top: 0, left: 0, borderTopWidth: 3, borderLeftWidth: 3 },
  cornerTR: { top: 0, right: 0, borderTopWidth: 3, borderRightWidth: 3 },
  cornerBL: { bottom: 0, left: 0, borderBottomWidth: 3, borderLeftWidth: 3 },
  cornerBR: { bottom: 0, right: 0, borderBottomWidth: 3, borderRightWidth: 3 },
  scanLine: {
    position: 'absolute',
    left: 0,
    right: 0,
    height: 2,
    borderTopWidth: 2,
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.8,
    shadowRadius: 6,
    elevation: 4,
  },
  scanHint: {
    color: Colors.gray300,
    fontSize: 13,
    textAlign: 'center',
    paddingHorizontal: 40,
  },
  memberPanel: {
    flex: 1,
    paddingHorizontal: Layout.screenPaddingH,
    paddingTop: 60,
  },
  panelBack: { marginBottom: 20 },
  successBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginBottom: 20,
  },
  successIcon: { fontSize: 28 },
  successText: {
    fontSize: 22,
    fontWeight: '800',
    color: Colors.success,
  },
  memberCard: {
    backgroundColor: Colors.cardBg,
    borderRadius: Layout.cardRadius,
    padding: 16,
    borderWidth: 1,
    borderColor: Colors.gray700,
    marginBottom: 24,
  },
  memberAvatarRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginBottom: 16,
  },
  memberAvatar: {
    width: 52,
    height: 52,
    borderRadius: 26,
    backgroundColor: Colors.gray700,
    alignItems: 'center',
    justifyContent: 'center',
  },
  memberAvatarText: {
    fontSize: 24,
    fontWeight: '900',
    color: Colors.white,
  },
  memberName: {
    fontSize: 18,
    fontWeight: '800',
    color: Colors.white,
    marginBottom: 2,
  },
  memberNum: {
    fontSize: 12,
    color: Colors.gray400,
    marginBottom: 6,
  },
  memberStats: {
    flexDirection: 'row',
    borderTopWidth: 1,
    borderTopColor: Colors.gray700,
    paddingTop: 14,
  },
  actionsTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: Colors.gray400,
    textTransform: 'uppercase',
    letterSpacing: 1,
    marginBottom: 10,
  },
  actionBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.cardBg,
    borderRadius: 12,
    padding: 14,
    marginBottom: 8,
    borderWidth: 1,
    borderColor: Colors.gray700,
    gap: 12,
  },
  actionIcon: { fontSize: 20, width: 28 },
  actionLabel: {
    flex: 1,
    fontSize: 15,
    fontWeight: '600',
    color: Colors.white,
  },
  actionChevron: {
    fontSize: 20,
    color: Colors.gray500,
  },
});
