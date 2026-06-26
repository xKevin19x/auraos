import { useEffect, useRef, useState, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Pressable,
  Animated,
  Easing,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { supabase } from '@/lib/supabase';
import { useAuthStore } from '@/store/authStore';
import { Colors, Typography, Spacing, BorderRadius } from '@/lib/theme';

const POLL_INTERVAL_MS = 5000;

export default function VerifyEmailScreen() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const params = useLocalSearchParams<{ email?: string }>();
  const { user } = useAuthStore();

  const userEmail = params.email ?? user?.email ?? '';

  const [isChecking, setIsChecking] = useState(false);
  const [resendCooldown, setResendCooldown] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const [resendSuccess, setResendSuccess] = useState(false);

  // Animations
  const envelopeScale = useRef(new Animated.Value(0.8)).current;
  const envelopeOpacity = useRef(new Animated.Value(0)).current;
  const pulseAnim = useRef(new Animated.Value(1)).current;

  // Entrance animation
  useEffect(() => {
    Animated.parallel([
      Animated.spring(envelopeScale, {
        toValue: 1,
        tension: 50,
        friction: 8,
        useNativeDriver: true,
      }),
      Animated.timing(envelopeOpacity, {
        toValue: 1,
        duration: 600,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: true,
      }),
    ]).start();

    // Continuous pulse on the icon
    Animated.loop(
      Animated.sequence([
        Animated.timing(pulseAnim, {
          toValue: 1.05,
          duration: 1500,
          easing: Easing.inOut(Easing.sin),
          useNativeDriver: true,
        }),
        Animated.timing(pulseAnim, {
          toValue: 1,
          duration: 1500,
          easing: Easing.inOut(Easing.sin),
          useNativeDriver: true,
        }),
      ])
    ).start();
  }, [envelopeScale, envelopeOpacity, pulseAnim]);

  // Auto-poll for email confirmation
  useEffect(() => {
    const interval = setInterval(async () => {
      try {
        const { data: { session } } = await supabase.auth.getSession();
        if (session?.user?.email_confirmed_at) {
          clearInterval(interval);
          handleVerified();
        }
      } catch {
        // Silent polling failure
      }
    }, POLL_INTERVAL_MS);

    return () => clearInterval(interval);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Resend cooldown timer
  useEffect(() => {
    if (resendCooldown <= 0) return;
    const timer = setTimeout(() => {
      setResendCooldown((c) => c - 1);
    }, 1000);
    return () => clearTimeout(timer);
  }, [resendCooldown]);

  const handleVerified = useCallback(async () => {
    // Navigate to onboarding interview after verification
    const { data: { session } } = await supabase.auth.getSession();
    if (session?.user) {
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
      router.replace('/onboarding-interview');
    }
  }, [router]);

  const handleCheckVerification = useCallback(async () => {
    setIsChecking(true);
    setError(null);
    try {
      // Refresh the session to get the latest user data
      const { data: { session }, error: sessionError } = await supabase.auth.getSession();

      if (sessionError) {
        throw new Error(sessionError.message);
      }

      if (session?.user?.email_confirmed_at) {
        await handleVerified();
      } else {
        // Try refreshing the session from server
        const { data: refreshData } = await supabase.auth.refreshSession();
        if (refreshData.session?.user?.email_confirmed_at) {
          await handleVerified();
        } else {
          setError("Votre email n'a pas encore été vérifié. Vérifiez votre boîte de réception.");
        }
      }
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Erreur de vérification";
      setError(msg);
    } finally {
      setIsChecking(false);
    }
  }, [handleVerified]);

  const handleResendEmail = useCallback(async () => {
    if (resendCooldown > 0 || !userEmail) return;
    setError(null);
    setResendSuccess(false);

    try {
      const { error: resendError } = await supabase.auth.resend({
        type: 'signup',
        email: userEmail,
      });

      if (resendError) {
        throw new Error(resendError.message);
      }

      setResendSuccess(true);
      setResendCooldown(60);
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Erreur lors de l'envoi";
      setError(msg);
    }
  }, [userEmail, resendCooldown]);

  const handleBackToLogin = useCallback(() => {
    router.replace('/(auth)/login');
  }, [router]);

  return (
    <View style={[styles.container, { paddingTop: insets.top + 40, paddingBottom: insets.bottom + 20 }]}>
      {/* Background glow */}
      <View style={styles.glowOrb} />

      {/* Main content */}
      <View style={styles.content}>
        {/* Animated envelope icon */}
        <Animated.View
          style={[
            styles.iconContainer,
            {
              opacity: envelopeOpacity,
              transform: [{ scale: envelopeScale }, { scale: pulseAnim }],
            },
          ]}
        >
          <View style={styles.iconOuterRing}>
            <View style={styles.iconInnerRing}>
              <Ionicons name="mail-outline" size={40} color={Colors.primaryLight} />
            </View>
          </View>
        </Animated.View>

        {/* Title & message */}
        <View style={styles.textContainer}>
          <Text style={styles.title}>Vérifiez votre email</Text>
          <Text style={styles.message}>
            Un email de vérification a été envoyé à
          </Text>
          <Text style={styles.emailText} selectable>{userEmail}</Text>
          <Text style={styles.submessage}>
            Cliquez sur le lien dans l&apos;email pour activer votre compte AURA OS.
          </Text>
        </View>

        {/* Status messages */}
        {error && (
          <View style={styles.errorBanner}>
            <Ionicons name="alert-circle" size={16} color={Colors.error} />
            <Text style={styles.errorText}>{error}</Text>
          </View>
        )}

        {resendSuccess && (
          <View style={styles.successBanner}>
            <Ionicons name="checkmark-circle" size={16} color={Colors.success} />
            <Text style={styles.successText}>Email renvoyé avec succès</Text>
          </View>
        )}

        {/* Action buttons */}
        <View style={styles.actionsContainer}>
          <Pressable
            style={({ pressed }) => [
              styles.primaryButton,
              pressed && styles.buttonPressed,
              isChecking && styles.buttonDisabled,
            ]}
            onPress={handleCheckVerification}
            disabled={isChecking}
          >
            {isChecking ? (
              <Animated.View style={styles.spinnerWrap}>
                <Ionicons name="sync" size={18} color={Colors.white} />
              </Animated.View>
            ) : (
              <>
                <Ionicons name="checkmark-circle-outline" size={18} color={Colors.white} />
                <Text style={styles.primaryButtonText}>J&apos;ai vérifié mon email</Text>
              </>
            )}
          </Pressable>

          <Pressable
            style={({ pressed }) => [
              styles.secondaryButton,
              pressed && styles.buttonPressed,
              resendCooldown > 0 && styles.buttonDisabled,
            ]}
            onPress={handleResendEmail}
            disabled={resendCooldown > 0}
          >
            <Ionicons name="refresh-outline" size={18} color={Colors.primaryLight} />
            <Text style={styles.secondaryButtonText}>
              {resendCooldown > 0
                ? `Renvoyer l'email (${resendCooldown}s)`
                : "Renvoyer l'email"}
            </Text>
          </Pressable>
        </View>
      </View>

      {/* Footer */}
      <View style={styles.footer}>
        <Text style={styles.footerHint}>
          Vérifiez aussi vos spams si vous ne trouvez pas l&apos;email.
        </Text>
        <Pressable onPress={handleBackToLogin} style={styles.backLink}>
          <Ionicons name="arrow-back" size={14} color={Colors.primaryLight} />
          <Text style={styles.backLinkText}>Retour à la connexion</Text>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: Spacing['2xl'],
  },
  glowOrb: {
    position: 'absolute',
    width: 300,
    height: 300,
    top: '15%',
    borderRadius: 150,
    backgroundColor: Colors.primary,
    opacity: 0.04,
  },
  content: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing['2xl'],
    width: '100%',
  },

  // Icon
  iconContainer: {
    marginBottom: Spacing.lg,
  },
  iconOuterRing: {
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: 'rgba(124, 58, 237, 0.08)',
    borderWidth: 1,
    borderColor: 'rgba(124, 58, 237, 0.2)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconInnerRing: {
    width: 72,
    height: 72,
    borderRadius: 36,
    backgroundColor: 'rgba(124, 58, 237, 0.12)',
    borderWidth: 1,
    borderColor: 'rgba(167, 139, 250, 0.3)',
    alignItems: 'center',
    justifyContent: 'center',
  },

  // Text
  textContainer: {
    alignItems: 'center',
    gap: Spacing.sm,
  },
  title: {
    ...Typography.title,
    color: Colors.textPrimary,
    textAlign: 'center',
  },
  message: {
    ...Typography.body,
    color: Colors.textSecondary,
    textAlign: 'center',
  },
  emailText: {
    ...Typography.bodyMedium,
    color: Colors.primaryLight,
    textAlign: 'center',
  },
  submessage: {
    ...Typography.caption,
    color: Colors.textMuted,
    textAlign: 'center',
    marginTop: Spacing.xs,
    lineHeight: 20,
  },

  // Status banners
  errorBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    backgroundColor: Colors.errorBg,
    padding: Spacing.md,
    borderRadius: BorderRadius.md,
    borderCurve: 'continuous',
    width: '100%',
  },
  errorText: {
    ...Typography.caption,
    color: Colors.error,
    flex: 1,
  },
  successBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    backgroundColor: Colors.successBg,
    padding: Spacing.md,
    borderRadius: BorderRadius.md,
    borderCurve: 'continuous',
    width: '100%',
  },
  successText: {
    ...Typography.caption,
    color: Colors.success,
    flex: 1,
  },

  // Actions
  actionsContainer: {
    width: '100%',
    gap: Spacing.md,
  },
  primaryButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.sm,
    height: 56,
    backgroundColor: Colors.primary,
    borderRadius: BorderRadius.lg,
    borderCurve: 'continuous',
  },
  primaryButtonText: {
    ...Typography.headline,
    color: Colors.white,
    fontSize: 16,
  },
  secondaryButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.sm,
    height: 48,
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.lg,
    borderCurve: 'continuous',
    borderWidth: 1,
    borderColor: Colors.border,
  },
  secondaryButtonText: {
    ...Typography.bodyMedium,
    color: Colors.primaryLight,
  },
  buttonPressed: {
    opacity: 0.85,
    transform: [{ scale: 0.98 }],
  },
  buttonDisabled: {
    opacity: 0.5,
  },
  spinnerWrap: {
    width: 18,
    height: 18,
    alignItems: 'center',
    justifyContent: 'center',
  },

  // Footer
  footer: {
    alignItems: 'center',
    gap: Spacing.md,
    paddingBottom: Spacing.lg,
  },
  footerHint: {
    ...Typography.small,
    color: Colors.textMuted,
    textAlign: 'center',
  },
  backLink: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.xs,
    paddingVertical: Spacing.sm,
  },
  backLinkText: {
    ...Typography.captionMedium,
    color: Colors.primaryLight,
  },
});
