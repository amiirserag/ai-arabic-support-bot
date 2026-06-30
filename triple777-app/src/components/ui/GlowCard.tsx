import React from 'react';
import { View, StyleSheet, ViewStyle } from 'react-native';
import { Colors } from '../../constants/colors';
import { Layout } from '../../constants/layout';

interface Props {
  children: React.ReactNode;
  glowColor?: string;
  style?: ViewStyle;
  padding?: number;
}

export function GlowCard({
  children,
  glowColor = Colors.glowPink,
  style,
  padding = 16,
}: Props) {
  return (
    <View style={[styles.outer, { shadowColor: glowColor }, style]}>
      <View style={[styles.inner, { padding }]}>{children}</View>
    </View>
  );
}

const styles = StyleSheet.create({
  outer: {
    borderRadius: Layout.cardRadius,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.4,
    shadowRadius: 12,
    elevation: 8,
  },
  inner: {
    backgroundColor: Colors.cardBg,
    borderRadius: Layout.cardRadius,
    borderWidth: 1,
    borderColor: Colors.gray700,
    overflow: 'hidden',
  },
});
