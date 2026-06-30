import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { NeonButton } from '../../components/ui/NeonButton';
import { Colors } from '../../constants/colors';
import { Layout } from '../../constants/layout';
import { supabase } from '../../services/supabase';
import { useAuthStore } from '../../store/authStore';

interface Props {
  navigation: any;
}

export function LoginScreen({ navigation }: Props) {
  const [phone, setPhone] = useState('');
  const [loading, setLoading] = useState(false);
  const enterGuestMode = useAuthStore((s) => s.enterGuestMode);

  const handlePhoneLogin = async () => {
    const cleaned = phone.trim().replace(/\s/g, '');
    if (!cleaned || cleaned.length < 9) {
      Alert.alert('Invalid Number', 'Please enter a valid UAE mobile number.');
      return;
    }

    // Ensure E.164 format
    const e164 = cleaned.startsWith('+') ? cleaned : `+971${cleaned.replace(/^0/, '')}`;

    setLoading(true);
    const { error } = await supabase.auth.signInWithOtp({ phone: e164 });
    setLoading(false);

    if (error) {
      Alert.alert('Error', error.message);
      return;
    }

    navigation.navigate('OTP', { phone: e164 });
  };

  const handleAppleSignIn = async () => {
    // Expo AuthSession handles Apple/Google OAuth
    Alert.alert(
      'Apple Sign In',
      'Apple authentication requires a physical device and Apple Developer configuration.'
    );
  };

  const handleGoogleSignIn = async () => {
    Alert.alert(
      'Google Sign In',
      'Google authentication requires OAuth configuration in Supabase.'
    );
  };

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      style={styles.flex}
    >
      <LinearGradient colors={['#0A0A0A', '#111118']} style={styles.container}>
        <ScrollView
          contentContainerStyle={styles.scroll}
          keyboardShouldPersistTaps="handled"
        >
          {/* Header */}
          <View style={styles.header}>
            <Text style={styles.logo}>777</Text>
            <Text style={styles.logoSub}>TRIPLE</Text>
            <View style={styles.divider} />
            <Text style={styles.heading}>Welcome Back</Text>
            <Text style={styles.subheading}>
              Sign in to access your membership, rewards, and exclusive experiences.
            </Text>
          </View>

          {/* Phone Input */}
          <View style={styles.form}>
            <Text style={styles.inputLabel}>Mobile Number</Text>
            <View style={styles.phoneRow}>
              <View style={styles.countryCode}>
                <Text style={styles.flag}>🇦🇪</Text>
                <Text style={styles.code}>+971</Text>
              </View>
              <TextInput
                style={styles.phoneInput}
                value={phone}
                onChangeText={setPhone}
                placeholder="50 123 4567"
                placeholderTextColor={Colors.gray500}
                keyboardType="phone-pad"
                maxLength={12}
                returnKeyType="done"
                onSubmitEditing={handlePhoneLogin}
              />
            </View>

            <NeonButton
              label="Send Verification Code"
              onPress={handlePhoneLogin}
              loading={loading}
              style={{ marginTop: 16 }}
            />
          </View>

          {/* Divider */}
          <View style={styles.orRow}>
            <View style={styles.orLine} />
            <Text style={styles.orText}>OR</Text>
            <View style={styles.orLine} />
          </View>

          {/* Social Login */}
          <View style={styles.socialRow}>
            <TouchableOpacity style={styles.socialBtn} onPress={handleAppleSignIn}>
              <Text style={styles.socialIcon}>󰀅</Text>
              <Text style={styles.socialLabel}>Apple</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.socialBtn} onPress={handleGoogleSignIn}>
              <Text style={styles.socialIcon}>G</Text>
              <Text style={styles.socialLabel}>Google</Text>
            </TouchableOpacity>
          </View>

          {/* Guest mode */}
          <TouchableOpacity style={styles.guestBtn} onPress={enterGuestMode}>
            <Text style={styles.guestText}>Continue as Guest</Text>
          </TouchableOpacity>

          {/* Terms */}
          <Text style={styles.terms}>
            By continuing you agree to Triple777's{' '}
            <Text style={styles.termsLink}>Terms of Service</Text> and{' '}
            <Text style={styles.termsLink}>Privacy Policy</Text>.
          </Text>
        </ScrollView>
      </LinearGradient>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  container: { flex: 1 },
  scroll: {
    flexGrow: 1,
    paddingHorizontal: Layout.screenPaddingH,
    paddingTop: 80,
    paddingBottom: 40,
  },
  header: {
    alignItems: 'center',
    marginBottom: 40,
  },
  logo: {
    fontSize: 56,
    fontWeight: '900',
    color: Colors.white,
    letterSpacing: -3,
    textShadowColor: Colors.neonPink,
    textShadowOffset: { width: 0, height: 0 },
    textShadowRadius: 16,
  },
  logoSub: {
    fontSize: 14,
    fontWeight: '800',
    color: Colors.neonPink,
    letterSpacing: 8,
  },
  divider: {
    width: 60,
    height: 1.5,
    backgroundColor: Colors.gray700,
    marginVertical: 24,
  },
  heading: {
    fontSize: 26,
    fontWeight: '800',
    color: Colors.white,
    marginBottom: 8,
  },
  subheading: {
    fontSize: 14,
    color: Colors.gray400,
    textAlign: 'center',
    lineHeight: 21,
    maxWidth: 280,
  },
  form: { gap: 0 },
  inputLabel: {
    fontSize: 12,
    fontWeight: '600',
    color: Colors.gray300,
    textTransform: 'uppercase',
    letterSpacing: 0.8,
    marginBottom: 10,
  },
  phoneRow: {
    flexDirection: 'row',
    borderWidth: 1,
    borderColor: Colors.gray700,
    borderRadius: Layout.buttonRadius,
    backgroundColor: Colors.gray800,
    overflow: 'hidden',
  },
  countryCode: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 14,
    gap: 6,
    borderRightWidth: 1,
    borderRightColor: Colors.gray700,
    backgroundColor: Colors.gray900,
  },
  flag: { fontSize: 18 },
  code: { color: Colors.gray300, fontSize: 15, fontWeight: '600' },
  phoneInput: {
    flex: 1,
    color: Colors.white,
    fontSize: 16,
    paddingHorizontal: 14,
    paddingVertical: 16,
    fontWeight: '500',
  },
  orRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginVertical: 28,
    gap: 12,
  },
  orLine: { flex: 1, height: 1, backgroundColor: Colors.gray700 },
  orText: { color: Colors.gray500, fontSize: 12, fontWeight: '600', letterSpacing: 1 },
  socialRow: {
    flexDirection: 'row',
    gap: 12,
  },
  socialBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 14,
    borderRadius: Layout.buttonRadius,
    borderWidth: 1,
    borderColor: Colors.gray700,
    backgroundColor: Colors.gray800,
  },
  socialIcon: {
    fontSize: 18,
    color: Colors.white,
    fontWeight: '700',
  },
  socialLabel: {
    color: Colors.white,
    fontSize: 14,
    fontWeight: '600',
  },
  guestBtn: {
    marginTop: 20,
    alignItems: 'center',
    paddingVertical: 12,
  },
  guestText: {
    color: Colors.gray400,
    fontSize: 14,
    fontWeight: '500',
    textDecorationLine: 'underline',
  },
  terms: {
    marginTop: 24,
    fontSize: 11,
    color: Colors.gray500,
    textAlign: 'center',
    lineHeight: 17,
  },
  termsLink: {
    color: Colors.neonPink,
    fontWeight: '600',
  },
});
