import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { LoyaltyTier } from '../../types';
import { TIER_COLORS, TIER_LABELS } from '../../services/loyalty';
import { Colors } from '../../constants/colors';

interface Props {
  tier: LoyaltyTier;
  size?: 'sm' | 'md' | 'lg';
}

export function TierBadge({ tier, size = 'md' }: Props) {
  const color = TIER_COLORS[tier];
  const label = TIER_LABELS[tier];

  const sizeStyles = {
    sm: { paddingH: 8, paddingV: 3, fontSize: 10 },
    md: { paddingH: 12, paddingV: 5, fontSize: 11 },
    lg: { paddingH: 16, paddingV: 7, fontSize: 13 },
  }[size];

  return (
    <View
      style={[
        styles.badge,
        {
          paddingHorizontal: sizeStyles.paddingH,
          paddingVertical: sizeStyles.paddingV,
          borderColor: color,
          backgroundColor: `${color}20`,
        },
      ]}
    >
      <View style={[styles.dot, { backgroundColor: color }]} />
      <Text
        style={[
          styles.label,
          { fontSize: sizeStyles.fontSize, color },
        ]}
      >
        {label.toUpperCase()}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 100,
    borderWidth: 1,
    gap: 5,
    alignSelf: 'flex-start',
  },
  dot: {
    width: 5,
    height: 5,
    borderRadius: 3,
  },
  label: {
    fontWeight: '700',
    letterSpacing: 0.8,
  },
});
