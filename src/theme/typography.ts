import {TextStyle, Platform} from 'react-native';
import {Colors} from './colors';

const fontFamily = Platform.select({
  ios: 'System',
  android: 'sans-serif',
  default: 'System',
});

const fontFamilyMedium = Platform.select({
  ios: 'System',
  android: 'sans-serif-medium',
  default: 'System',
});

export const Typography: Record<string, TextStyle> = {
  // Headings
  h1: {
    fontFamily,
    fontSize: 28,
    fontWeight: '700',
    color: Colors.textPrimary,
    lineHeight: 36,
    letterSpacing: -0.3,
  },
  h2: {
    fontFamily,
    fontSize: 22,
    fontWeight: '700',
    color: Colors.textPrimary,
    lineHeight: 28,
    letterSpacing: -0.2,
  },
  h3: {
    fontFamily,
    fontSize: 18,
    fontWeight: '600',
    color: Colors.textPrimary,
    lineHeight: 24,
  },

  // Body
  bodyLarge: {
    fontFamily,
    fontSize: 16,
    fontWeight: '400',
    color: Colors.textPrimary,
    lineHeight: 24,
  },
  body: {
    fontFamily,
    fontSize: 14,
    fontWeight: '400',
    color: Colors.textPrimary,
    lineHeight: 20,
  },
  bodySecondary: {
    fontFamily,
    fontSize: 14,
    fontWeight: '400',
    color: Colors.textSecondary,
    lineHeight: 20,
  },
  bodySmall: {
    fontFamily,
    fontSize: 12,
    fontWeight: '400',
    color: Colors.textSecondary,
    lineHeight: 16,
  },

  // Labels & Badges
  label: {
    fontFamily: fontFamilyMedium,
    fontSize: 14,
    fontWeight: '600',
    color: Colors.textPrimary,
    lineHeight: 20,
  },
  labelSmall: {
    fontFamily: fontFamilyMedium,
    fontSize: 12,
    fontWeight: '600',
    color: Colors.textPrimary,
    lineHeight: 16,
  },
  badge: {
    fontFamily: fontFamilyMedium,
    fontSize: 11,
    fontWeight: '600',
    lineHeight: 14,
    letterSpacing: 0.3,
  },

  // Buttons
  button: {
    fontFamily: fontFamilyMedium,
    fontSize: 16,
    fontWeight: '600',
    lineHeight: 20,
    letterSpacing: 0.2,
  },
  buttonSmall: {
    fontFamily: fontFamilyMedium,
    fontSize: 14,
    fontWeight: '600',
    lineHeight: 18,
    letterSpacing: 0.2,
  },

  // Caption
  caption: {
    fontFamily,
    fontSize: 12,
    fontWeight: '400',
    color: Colors.textTertiary,
    lineHeight: 16,
  },

  // Input
  input: {
    fontFamily,
    fontSize: 16,
    fontWeight: '400',
    color: Colors.textPrimary,
    lineHeight: 22,
  },

  // Tab
  tab: {
    fontFamily: fontFamilyMedium,
    fontSize: 12,
    fontWeight: '600',
    lineHeight: 16,
    letterSpacing: 0.3,
  },
};
