import React, { useState, useRef, useEffect } from 'react';
import {
  View,
  Text,
  TextInput,
  StyleSheet,
  TouchableOpacity,
  Alert,
  Keyboard,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { NeonButton } from '../../components/ui/NeonButton';
import { Colors } from '../../constants/colors';
import { Layout } from '../../constants/layout';
import { supabase } from '../../services/supabase';
import { useAuthStore } from '../../store/authStore';

const OTP_LENGTH = 6;

interface Props {
  navigation: any;
  route: { params: { phone: string } };
}

export function OTPScreen({ navigation, route }: Props) {
  const { phone } = route.params;
  const [otp, setOtp] = useState('');
  const [loading, setLoading] = useState(false);
  const [resendTimer, setResendTimer] = useState(60);
  const inputRef = useRef<TextInput>(null);
  const setSession = useAuthStore((s) => s.setSession);
  const setMember = useAuthStore((s) => s.setMember);

  useEffect(() => {
    if (resendTimer <= 0) return;
    const timer = setInterval(() => setResendTimer((t) => t - 1), 1000);
    return () => clearInterval(timer);
  }, [resendTimer]);

  const handleVerify = async () => {
    if (otp.length !== OTP_LENGTH) return;
    Keyboard.dismiss();
    setLoading(true);

    const { data, error } = await supabase.auth.verifyOtp({
      phone,
      token: otp,
      type: 'sms',
    });

    if (error || !data.session) {
      setLoading(false);
      Alert.alert('Invalid Code', 'The verification code is incorrect or expired.');
      return;
    }

    // Upsert member record
    const { data: memberData } = await supabase
      .from('members')
      .upsert(
        {
          id: data.session.user.id,
          phone: phone,
          member_since: new Date().toISOString(),
          tier: 'player',
          total_points: 0,
          total_spend: 0,
          arcade_credits: 0,
          visit_count: 0,
          full_name: 'New Member',
        },
        { onConflict: 'id', ignoreDuplicates: true }
      )
      .select()
      .single();

    setLoading(false);
    setSession(data.session);
    if (memberData) setMember(memberData as any);
  };

  const handleResend = async () => {
    if (resendTimer > 0) return;
    const { error } = await supabase.auth.signInWithOtp({ phone });
    if (!error) setResendTimer(60);
  };

  const digits = Array.from({ length: OTP_LENGTH }, (_, i) => otp[i] ?? '');

  return (
    <LinearGradient colors={['#0A0A0A', '#111118']} style={styles.container}>
      <TouchableOpacity style={styles.backBtn} onPress={() => navigation.goBack()}>
        <Text style={styles.backText}>← Back</Text>
      </TouchableOpacity>

      <View style={styles.content}>
        <Text style={styles.heading}>Verify Your Number</Text>
        <Text style={styles.subheading}>
          We sent a 6-digit code to{'\n'}
          <Text style={styles.phone}>{phone}</Text>
        </Text>

        {/* OTP Display */}
        <View style={styles.otpRow}>
          {digits.map((digit, index) => (
            <View
              key={index}
              style={[
                styles.otpBox,
                digit ? styles.otpBoxFilled : null,
                index === otp.length ? styles.otpBoxActive : null,
              ]}
            >
              <Text style={styles.otpDigit}>{digit}</Text>
            </View>
          ))}
        </View>

        {/* Hidden input */}
        <TextInput
          ref={inputRef}
          style={styles.hiddenInput}
          value={otp}
          onChangeText={(text) => {
            const clean = text.replace(/\D/g, '').slice(0, OTP_LENGTH);
            setOtp(clean);
          }}
          keyboardType="number-pad"
          maxLength={OTP_LENGTH}
          autoFocus
          caretHidden
        />

        <TouchableOpacity
          style={styles.otpTap}
          onPress={() => inputRef.current?.focus()}
          activeOpacity={1}
        />

        <NeonButton
          label="Verify"
          onPress={handleVerify}
          disabled={otp.length !== OTP_LENGTH}
          loading={loading}
          style={{ marginTop: 32 }}
        />

        {/* Resend */}
        <View style={styles.resendRow}>
          <Text style={styles.resendText}>Didn't receive the code? </Text>
          <TouchableOpacity onPress={handleResend} disabled={resendTimer > 0}>
            <Text
              style={[
                styles.resendLink,
                resendTimer > 0 && { color: Colors.gray500 },
              ]}
            >
              {resendTimer > 0 ? `Resend in ${resendTimer}s` : 'Resend'}
            </Text>
          </TouchableOpacity>
        </View>
      </View>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  backBtn: {
    position: 'absolute',
    top: 60,
    left: Layout.screenPaddingH,
    zIndex: 10,
  },
  backText: {
    color: Colors.gray300,
    fontSize: 15,
    fontWeight: '500',
  },
  content: {
    flex: 1,
    paddingHorizontal: Layout.screenPaddingH,
    paddingTop: 140,
    alignItems: 'center',
  },
  heading: {
    fontSize: 26,
    fontWeight: '800',
    color: Colors.white,
    marginBottom: 12,
  },
  subheading: {
    fontSize: 14,
    color: Colors.gray400,
    textAlign: 'center',
    lineHeight: 22,
    marginBottom: 40,
  },
  phone: {
    color: Colors.neonPink,
    fontWeight: '600',
  },
  otpRow: {
    flexDirection: 'row',
    gap: 12,
    justifyContent: 'center',
  },
  otpBox: {
    width: 48,
    height: 56,
    borderRadius: 10,
    borderWidth: 1.5,
    borderColor: Colors.gray700,
    backgroundColor: Colors.gray800,
    alignItems: 'center',
    justifyContent: 'center',
  },
  otpBoxFilled: {
    borderColor: Colors.neonPink,
    backgroundColor: Colors.gray900,
  },
  otpBoxActive: {
    borderColor: Colors.electricPurple,
    shadowColor: Colors.electricPurple,
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.6,
    shadowRadius: 6,
    elevation: 4,
  },
  otpDigit: {
    fontSize: 22,
    fontWeight: '700',
    color: Colors.white,
  },
  hiddenInput: {
    position: 'absolute',
    opacity: 0,
    height: 0,
  },
  otpTap: {
    position: 'absolute',
    width: 340,
    height: 80,
    marginTop: 150,
  },
  resendRow: {
    flexDirection: 'row',
    marginTop: 24,
    alignItems: 'center',
  },
  resendText: {
    color: Colors.gray500,
    fontSize: 13,
  },
  resendLink: {
    color: Colors.neonPink,
    fontSize: 13,
    fontWeight: '600',
  },
});
