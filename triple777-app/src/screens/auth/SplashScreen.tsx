import React, { useEffect, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Animated,
  Dimensions,
  StatusBar,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Colors } from '../../constants/colors';

const { width, height } = Dimensions.get('window');

interface Props {
  onAnimationComplete: () => void;
}

export function SplashScreen({ onAnimationComplete }: Props) {
  const logoScale = useRef(new Animated.Value(0.3)).current;
  const logoOpacity = useRef(new Animated.Value(0)).current;
  const glowOpacity = useRef(new Animated.Value(0)).current;
  const taglineOpacity = useRef(new Animated.Value(0)).current;
  const reelAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.sequence([
      // Logo appears
      Animated.parallel([
        Animated.spring(logoScale, {
          toValue: 1,
          tension: 60,
          friction: 8,
          useNativeDriver: true,
        }),
        Animated.timing(logoOpacity, {
          toValue: 1,
          duration: 600,
          useNativeDriver: true,
        }),
      ]),
      // Glow pulses
      Animated.timing(glowOpacity, {
        toValue: 1,
        duration: 400,
        useNativeDriver: true,
      }),
      // Reel spin animation
      Animated.timing(reelAnim, {
        toValue: 1,
        duration: 800,
        useNativeDriver: true,
      }),
      // Tagline appears
      Animated.timing(taglineOpacity, {
        toValue: 1,
        duration: 500,
        useNativeDriver: true,
      }),
      // Hold
      Animated.delay(800),
      // Fade out
      Animated.parallel([
        Animated.timing(logoOpacity, {
          toValue: 0,
          duration: 400,
          useNativeDriver: true,
        }),
        Animated.timing(taglineOpacity, {
          toValue: 0,
          duration: 400,
          useNativeDriver: true,
        }),
        Animated.timing(glowOpacity, {
          toValue: 0,
          duration: 400,
          useNativeDriver: true,
        }),
      ]),
    ]).start(onAnimationComplete);
  }, []);

  const reelRotate = reelAnim.interpolate({
    inputRange: [0, 1],
    outputRange: ['0deg', '360deg'],
  });

  return (
    <View style={styles.container}>
      <StatusBar hidden />
      <LinearGradient
        colors={['#0A0A0A', '#1A0A1A', '#0A0A2A']}
        style={StyleSheet.absoluteFill}
      />

      {/* Particle effects */}
      <Animated.View style={[styles.glow, styles.glow1, { opacity: glowOpacity }]} />
      <Animated.View style={[styles.glow, styles.glow2, { opacity: glowOpacity }]} />

      {/* Casino reel decoration */}
      <Animated.Text
        style={[
          styles.reel,
          { transform: [{ rotate: reelRotate }], opacity: glowOpacity },
        ]}
      >
        ◈
      </Animated.Text>

      {/* Logo */}
      <Animated.View
        style={[
          styles.logoContainer,
          {
            opacity: logoOpacity,
            transform: [{ scale: logoScale }],
          },
        ]}
      >
        <Text style={styles.logo777}>777</Text>
        <Text style={styles.logoTriple}>TRIPLE</Text>
        <View style={styles.logoUnderline} />
      </Animated.View>

      {/* Tagline */}
      <Animated.Text style={[styles.tagline, { opacity: taglineOpacity }]}>
        Play. Bowl. Watch. Party. Belong.
      </Animated.Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.black,
    alignItems: 'center',
    justifyContent: 'center',
  },
  glow: {
    position: 'absolute',
    borderRadius: 200,
  },
  glow1: {
    width: 300,
    height: 300,
    backgroundColor: Colors.glowPink,
    top: height * 0.2,
    left: -60,
  },
  glow2: {
    width: 250,
    height: 250,
    backgroundColor: Colors.glowPurple,
    bottom: height * 0.2,
    right: -50,
  },
  reel: {
    position: 'absolute',
    fontSize: 200,
    color: Colors.neonPink,
    opacity: 0.05,
  },
  logoContainer: {
    alignItems: 'center',
    gap: 4,
  },
  logo777: {
    fontSize: 80,
    fontWeight: '900',
    color: Colors.white,
    letterSpacing: -4,
    textShadowColor: Colors.neonPink,
    textShadowOffset: { width: 0, height: 0 },
    textShadowRadius: 20,
  },
  logoTriple: {
    fontSize: 22,
    fontWeight: '800',
    color: Colors.neonPink,
    letterSpacing: 12,
    textShadowColor: Colors.neonPink,
    textShadowOffset: { width: 0, height: 0 },
    textShadowRadius: 10,
  },
  logoUnderline: {
    width: 120,
    height: 2,
    backgroundColor: Colors.electricPurple,
    marginTop: 8,
    shadowColor: Colors.electricPurple,
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 1,
    shadowRadius: 6,
    elevation: 4,
  },
  tagline: {
    position: 'absolute',
    bottom: 80,
    color: Colors.gray400,
    fontSize: 13,
    letterSpacing: 2,
    textTransform: 'uppercase',
  },
});
