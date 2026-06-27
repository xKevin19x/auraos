import { useEffect, useRef, useState } from 'react';
import { View, Text, StyleSheet, Animated, Easing } from 'react-native';
import { Image } from 'expo-image';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useAuthStore } from '@/store/authStore';
import { useAppStore } from '@/store/useAppStore';
import { supabase } from '@/lib/supabase';
import { Colors, Spacing } from '@/lib/theme';

const auraLogo = require('@/assets/aura-logo.png');

const MIN_SPLASH_DURATION = 10000;

const STATUS_MESSAGES = [
  'Initialisation...',
  'Connexion aux agents IA...',
  'Chargement des modules...',
  'Synchronisation des données...',
  'Préparation de votre univers AURA...',
];

const FEATURES = [
  { icon: 'flash' as const, label: 'Intelligence\nArtificielle' },
  { icon: 'hardware-chip' as const, label: 'Agents\nAutonomes' },
  { icon: 'thunderstorm' as const, label: 'Automatisation\nIntelligente' },
  { icon: 'trending-up' as const, label: 'Croissance\nDurable' },
];

export default function SplashScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { isAuthenticated, isInitialized, initialize } = useAuthStore();
  const onboardingComplete = useAppStore((s) => s.onboardingComplete);
  const [statusIndex, setStatusIndex] = useState(0);
  const [minTimeElapsed, setMinTimeElapsed] = useState(false);

  // Animation values
  const logoOpacity = useRef(new Animated.Value(0)).current;
  const logoScale = useRef(new Animated.Value(0.85)).current;
  const subtitleOpacity = useRef(new Animated.Value(0)).current;
  const loaderOpacity = useRef(new Animated.Value(0)).current;
  const statusOpacity = useRef(new Animated.Value(0)).current;
  const featuresOpacity = useRef(new Animated.Value(0)).current;
  const footerOpacity = useRef(new Animated.Value(0)).current;
  const glowPulse = useRef(new Animated.Value(0.3)).current;
  const spinnerRotation = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    // Staggered entrance animations
    Animated.sequence([
      // Phase 1: Logo entrance (0-1.2s)
      Animated.parallel([
        Animated.timing(logoOpacity, {
          toValue: 1,
          duration: 1200,
          easing: Easing.out(Easing.cubic),
          useNativeDriver: true,
        }),
        Animated.spring(logoScale, {
          toValue: 1,
          tension: 40,
          friction: 8,
          useNativeDriver: true,
        }),
      ]),
      // Phase 2: Subtitle (1.2-1.8s)
      Animated.timing(subtitleOpacity, {
        toValue: 1,
        duration: 600,
        easing: Easing.out(Easing.quad),
        useNativeDriver: true,
      }),
      // Phase 3: Loader + status (1.8-2.5s)
      Animated.parallel([
        Animated.timing(loaderOpacity, {
          toValue: 1,
          duration: 500,
          useNativeDriver: true,
        }),
        Animated.timing(statusOpacity, {
          toValue: 1,
          duration: 600,
          useNativeDriver: true,
        }),
      ]),
      // Phase 4: Features row (2.5-3.2s)
      Animated.timing(featuresOpacity, {
        toValue: 1,
        duration: 700,
        easing: Easing.out(Easing.quad),
        useNativeDriver: true,
      }),
      // Phase 5: Footer (3.2-3.8s)
      Animated.timing(footerOpacity, {
        toValue: 1,
        duration: 500,
        useNativeDriver: true,
      }),
    ]).start();

    // Pulsing glow animation
    Animated.loop(
      Animated.sequence([
        Animated.timing(glowPulse, {
          toValue: 0.6,
          duration: 2000,
          easing: Easing.inOut(Easing.sin),
          useNativeDriver: true,
        }),
        Animated.timing(glowPulse, {
          toValue: 0.3,
          duration: 2000,
          easing: Easing.inOut(Easing.sin),
          useNativeDriver: true,
        }),
      ])
    ).start();

    // Spinner rotation
    Animated.loop(
      Animated.timing(spinnerRotation, {
        toValue: 1,
        duration: 2000,
        easing: Easing.linear,
        useNativeDriver: true,
      })
    ).start();

    // Cycle through status messages
    const statusInterval = setInterval(() => {
      setStatusIndex((prev) => (prev + 1) % STATUS_MESSAGES.length);
    }, 2800);

    // Initialize Supabase auth session check
    initialize();

    // Minimum splash duration for branding
    const timeout = setTimeout(() => {
      setMinTimeElapsed(true);
    }, MIN_SPLASH_DURATION);

    return () => {
      clearTimeout(timeout);
      clearInterval(statusInterval);
    };
  }, [initialize, logoOpacity, logoScale, subtitleOpacity, loaderOpacity, statusOpacity, featuresOpacity, footerOpacity, glowPulse, spinnerRotation]);

  // Navigate once auth is initialized AND minimum time has elapsed
  useEffect(() => {
    if (!isInitialized || !minTimeElapsed) return;

    const navigate = async () => {
      if (isAuthenticated) {
        try {
          const { data: { session } } = await supabase.auth.getSession();
          if (session?.user) {
            // Check if email is verified first
            if (!session.user.email_confirmed_at) {
              router.replace({ pathname: '/(auth)/verify-email', params: { email: session.user.email ?? '' } });
              return;
            }

            // Check if the user has completed the onboarding interview
            const { data: profile } = await supabase
              .from('profiles')
              .select('onboarding_complete')
              .eq('id', session.user.id)
              .single();

            if (profile?.onboarding_complete) {
              router.replace('/(tabs)/dashboard');
            } else {
              router.replace('/onboarding-interview');
            }
          } else {
            router.replace('/(auth)/login');
          }
        } catch {
          // Fallback: go to dashboard if we can't check
          router.replace('/(tabs)/dashboard');
        }
      } else if (onboardingComplete) {
        router.replace('/(auth)/login');
      } else {
        router.replace('/onboarding');
      }
    };

    navigate();
  }, [isInitialized, minTimeElapsed, isAuthenticated, onboardingComplete, router]);

  const spin = spinnerRotation.interpolate({
    inputRange: [0, 1],
    outputRange: ['0deg', '360deg'],
  });

  return (
    <View style={[styles.container, { paddingBottom: insets.bottom + 16 }]}>
      {/* Background glow effects */}
      <Animated.View style={[styles.glowOrb, styles.glowOrbPrimary, { opacity: glowPulse }]} />
      <Animated.View style={[styles.glowOrb, styles.glowOrbSecondary, { opacity: glowPulse }]} />

      {/* Main content area */}
      <View style={styles.mainContent}>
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
          <Image
            source={auraLogo}
            style={styles.logoImage}
            contentFit="contain"
          />
        </Animated.View>

        {/* Subtitle */}
        <Animated.View style={[styles.subtitleContainer, { opacity: subtitleOpacity }]}>
          <Text style={styles.subtitle}>VOTRE CERVEAU NUMERIQUE</Text>
          <Text style={styles.subtitle}>D&apos;ENTREPRISE</Text>
        </Animated.View>
      </View>

      {/* Loading section */}
      <View style={styles.loadingSection}>
        {/* Spinner */}
        <Animated.View style={[styles.spinnerContainer, { opacity: loaderOpacity }]}>
          <Animated.View style={[styles.spinnerRing, { transform: [{ rotate: spin }] }]}>
            <View style={styles.spinnerArc} />
          </Animated.View>
        </Animated.View>

        {/* Status text */}
        <Animated.View style={[styles.statusContainer, { opacity: statusOpacity }]}>
          <Text style={styles.statusTitle}>Initialisation...</Text>
          <Text style={styles.statusMessage}>{STATUS_MESSAGES[statusIndex]}</Text>
        </Animated.View>
      </View>

      {/* Features row */}
      <Animated.View style={[styles.featuresRow, { opacity: featuresOpacity }]}>
        <View style={styles.featuresCard}>
          {FEATURES.map((feature, index) => (
            <View key={index} style={styles.featureItem}>
              <View style={styles.featureIconCircle}>
                <Ionicons name={feature.icon} size={18} color={Colors.primaryLight} />
              </View>
              <Text style={styles.featureLabel}>{feature.label}</Text>
            </View>
          ))}
        </View>
      </Animated.View>

      {/* Footer */}
      <Animated.View style={[styles.footer, { opacity: footerOpacity }]}>
        <Text style={styles.footerText}>AURA OS 2026 - Tous droits reservés</Text>
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0A0A0F',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingTop: 60,
  },
  glowOrb: {
    position: 'absolute',
    borderRadius: 999,
  },
  glowOrbPrimary: {
    width: 340,
    height: 340,
    top: '15%',
    backgroundColor: '#7C3AED',
    opacity: 0.06,
  },
  glowOrbSecondary: {
    width: 200,
    height: 200,
    bottom: '30%',
    backgroundColor: '#3B82F6',
    opacity: 0.04,
  },
  mainContent: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.xl,
  },
  logoContainer: {
    alignItems: 'center',
  },
  logoImage: {
    width: 240,
    height: 240,
  },
  subtitleContainer: {
    alignItems: 'center',
    gap: 2,
  },
  subtitle: {
    fontSize: 13,
    letterSpacing: 4,
    fontFamily: 'Inter_500Medium',
    color: 'rgba(167, 139, 250, 0.7)',
    textAlign: 'center',
  },
  loadingSection: {
    alignItems: 'center',
    gap: Spacing.xl,
    marginBottom: Spacing['3xl'],
  },
  spinnerContainer: {
    width: 44,
    height: 44,
    alignItems: 'center',
    justifyContent: 'center',
  },
  spinnerRing: {
    width: 44,
    height: 44,
    borderRadius: 22,
    borderWidth: 2.5,
    borderColor: 'rgba(124, 58, 237, 0.15)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  spinnerArc: {
    position: 'absolute',
    top: -2.5,
    left: -2.5,
    right: -2.5,
    bottom: -2.5,
    borderRadius: 22,
    borderWidth: 2.5,
    borderColor: 'transparent',
    borderTopColor: '#A78BFA',
    borderRightColor: '#7C3AED',
  },
  statusContainer: {
    alignItems: 'center',
    gap: Spacing.xs,
  },
  statusTitle: {
    fontSize: 14,
    fontFamily: 'Inter_600SemiBold',
    color: Colors.textPrimary,
    letterSpacing: 1.5,
    textTransform: 'uppercase',
  },
  statusMessage: {
    fontSize: 12,
    fontFamily: 'Inter_400Regular',
    color: Colors.textSecondary,
    letterSpacing: 0.5,
  },
  featuresRow: {
    width: '100%',
    paddingHorizontal: Spacing.xl,
    marginBottom: Spacing['2xl'],
  },
  featuresCard: {
    flexDirection: 'row',
    backgroundColor: 'rgba(17, 17, 24, 0.9)',
    borderRadius: 16,
    borderCurve: 'continuous',
    borderWidth: 1,
    borderColor: 'rgba(124, 58, 237, 0.15)',
    paddingVertical: Spacing.lg,
    paddingHorizontal: Spacing.sm,
    justifyContent: 'space-around',
  },
  featureItem: {
    alignItems: 'center',
    gap: Spacing.sm,
    flex: 1,
  },
  featureIconCircle: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: 'rgba(124, 58, 237, 0.12)',
    borderWidth: 1,
    borderColor: 'rgba(167, 139, 250, 0.2)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  featureLabel: {
    fontSize: 10,
    fontFamily: 'Inter_500Medium',
    color: Colors.textSecondary,
    textAlign: 'center',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    lineHeight: 14,
  },
  footer: {
    alignItems: 'center',
    paddingBottom: Spacing.sm,
  },
  footerText: {
    fontSize: 10,
    fontFamily: 'Inter_400Regular',
    color: 'rgba(75, 85, 99, 0.6)',
    letterSpacing: 1,
    textTransform: 'uppercase',
  },
});
