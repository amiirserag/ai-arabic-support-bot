import { Dimensions } from 'react-native';

const { width, height } = Dimensions.get('window');

export const Layout = {
  window: { width, height },
  isSmallDevice: width < 375,
  screenPaddingH: 20,
  screenPaddingV: 24,
  cardRadius: 16,
  buttonRadius: 12,
  tagRadius: 8,
  spacing: {
    xs: 4,
    sm: 8,
    md: 16,
    lg: 24,
    xl: 32,
    xxl: 48,
  },
  tabBarHeight: 80,
  headerHeight: 60,
};
