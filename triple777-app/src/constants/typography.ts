import { StyleSheet } from 'react-native';
import { Colors } from './colors';

export const Typography = StyleSheet.create({
  displayXL: {
    fontSize: 48,
    fontWeight: '900',
    color: Colors.white,
    letterSpacing: -1,
  },
  displayLG: {
    fontSize: 36,
    fontWeight: '800',
    color: Colors.white,
    letterSpacing: -0.5,
  },
  displayMD: {
    fontSize: 28,
    fontWeight: '800',
    color: Colors.white,
  },
  h1: {
    fontSize: 24,
    fontWeight: '700',
    color: Colors.white,
  },
  h2: {
    fontSize: 20,
    fontWeight: '700',
    color: Colors.white,
  },
  h3: {
    fontSize: 17,
    fontWeight: '600',
    color: Colors.white,
  },
  bodyLG: {
    fontSize: 16,
    fontWeight: '400',
    color: Colors.gray300,
    lineHeight: 24,
  },
  bodyMD: {
    fontSize: 14,
    fontWeight: '400',
    color: Colors.gray300,
    lineHeight: 21,
  },
  bodySM: {
    fontSize: 12,
    fontWeight: '400',
    color: Colors.gray400,
    lineHeight: 18,
  },
  labelLG: {
    fontSize: 14,
    fontWeight: '700',
    color: Colors.white,
    textTransform: 'uppercase',
    letterSpacing: 1,
  },
  labelMD: {
    fontSize: 12,
    fontWeight: '600',
    color: Colors.gray300,
    textTransform: 'uppercase',
    letterSpacing: 0.8,
  },
  labelSM: {
    fontSize: 10,
    fontWeight: '600',
    color: Colors.gray400,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  numeric: {
    fontSize: 32,
    fontWeight: '800',
    color: Colors.white,
    fontVariant: ['tabular-nums'],
  },
  numericLG: {
    fontSize: 48,
    fontWeight: '900',
    color: Colors.white,
    fontVariant: ['tabular-nums'],
  },
});
