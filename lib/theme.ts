// AURA OS Design Tokens
export const Colors = {
  primary: '#7C3AED',
  primaryLight: '#A78BFA',
  primaryDark: '#5B21B6',

  background: '#0A0A0F',
  surface: '#111118',
  surfaceElevated: '#16161F',

  border: '#1E1E2E',
  borderLight: '#2A2A3C',

  textPrimary: '#F8F8FF',
  textSecondary: '#6B7280',
  textMuted: '#4B5563',

  accent: '#A78BFA',
  accentGlow: 'rgba(167, 139, 250, 0.15)',

  success: '#10B981',
  successBg: 'rgba(16, 185, 129, 0.1)',
  warning: '#F59E0B',
  warningBg: 'rgba(245, 158, 11, 0.1)',
  error: '#EF4444',
  errorBg: 'rgba(239, 68, 68, 0.1)',

  white: '#FFFFFF',
  black: '#000000',

  gradient: {
    primary: ['#7C3AED', '#A78BFA'],
    dark: ['#0A0A0F', '#111118'],
    glow: ['rgba(124, 58, 237, 0.3)', 'rgba(124, 58, 237, 0)'],
  },
} as const;

export const Spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  '2xl': 24,
  '3xl': 32,
  '4xl': 40,
  '5xl': 48,
  '6xl': 64,
} as const;

export const BorderRadius = {
  sm: 6,
  md: 10,
  lg: 14,
  xl: 18,
  '2xl': 24,
  full: 9999,
} as const;

export const Typography = {
  largeTitle: {
    fontSize: 32,
    lineHeight: 40,
    fontFamily: 'Inter_700Bold',
  },
  title: {
    fontSize: 24,
    lineHeight: 32,
    fontFamily: 'Inter_700Bold',
  },
  title2: {
    fontSize: 20,
    lineHeight: 28,
    fontFamily: 'Inter_600SemiBold',
  },
  headline: {
    fontSize: 17,
    lineHeight: 24,
    fontFamily: 'Inter_600SemiBold',
  },
  body: {
    fontSize: 15,
    lineHeight: 22,
    fontFamily: 'Inter_400Regular',
  },
  bodyMedium: {
    fontSize: 15,
    lineHeight: 22,
    fontFamily: 'Inter_500Medium',
  },
  caption: {
    fontSize: 13,
    lineHeight: 18,
    fontFamily: 'Inter_400Regular',
  },
  captionMedium: {
    fontSize: 13,
    lineHeight: 18,
    fontFamily: 'Inter_500Medium',
  },
  small: {
    fontSize: 11,
    lineHeight: 16,
    fontFamily: 'Inter_400Regular',
  },
} as const;
