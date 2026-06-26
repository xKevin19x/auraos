import { useEffect, useRef, useCallback, useMemo, useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  Pressable,
  ActivityIndicator,
  KeyboardAvoidingView,
  Animated,
  Easing,
} from 'react-native';
import { Image } from 'expo-image';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { ChatInput } from '@/components/chat/chat-input';
import { useOnboardingStore, type OnboardingMessage, type BusinessProfile } from '@/store/onboardingStore';
import { useDashboardStore } from '@/store/dashboardStore';
import { useAuthStore } from '@/store/authStore';
import { Colors, Typography, Spacing, BorderRadius } from '@/lib/theme';

const auraLogo = require('@/assets/aura-logo.png');

const QUICK_REPLIES_BY_STEP: Record<number, string[]> = {
  1: ['Agriculture', 'Commerce', 'Technologie', 'Services', 'Industrie', 'Santé'],
  2: ['1-5 employés', '5-20 employés', '20-50 employés', '50-100 employés', '+100 employés'],
  3: ['Gestion financière', 'Productivité', 'Marketing', 'Logistique', 'Ressources humaines'],
};

export default function OnboardingInterviewScreen() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const scrollViewRef = useRef<ScrollView>(null);
  const pulseAnim = useRef(new Animated.Value(0.4)).current;

  const {
    messages,
    isTyping,
    questionCount,
    isComplete,
    businessProfile,
    error,
    sendMessage,
    startInterview,
    confirmPlan,
    reset,
  } = useOnboardingStore();

  const { generateAndSaveConfig } = useDashboardStore();
  const { user } = useAuthStore();
  const [confirmLoading, setConfirmLoading] = useState(false);

  // Start the interview on mount
  useEffect(() => {
    startInterview();
  }, [startInterview]);

  // Auto-scroll to bottom
  useEffect(() => {
    const timer = setTimeout(() => {
      scrollViewRef.current?.scrollToEnd({ animated: true });
    }, 100);
    return () => clearTimeout(timer);
  }, [messages, isTyping]);

  // Typing pulse animation
  useEffect(() => {
    if (isTyping) {
      const animation = Animated.loop(
        Animated.sequence([
          Animated.timing(pulseAnim, {
            toValue: 1,
            duration: 800,
            easing: Easing.inOut(Easing.sin),
            useNativeDriver: true,
          }),
          Animated.timing(pulseAnim, {
            toValue: 0.4,
            duration: 800,
            easing: Easing.inOut(Easing.sin),
            useNativeDriver: true,
          }),
        ])
      );
      animation.start();
      return () => animation.stop();
    }
  }, [isTyping, pulseAnim]);

  const handleSend = useCallback(
    (text: string) => {
      sendMessage(text);
    },
    [sendMessage]
  );

  const handleQuickReply = useCallback(
    (reply: string) => {
      sendMessage(reply);
    },
    [sendMessage]
  );

  const handleConfirmPlan = useCallback(async () => {
    if (!user?.id || !businessProfile) return;
    setConfirmLoading(true);
    try {
      await confirmPlan(user.id);
      // Pre-generate dashboard config so it's ready when dashboard loads
      await generateAndSaveConfig(user.id, businessProfile);
      // Clean up onboarding state
      reset();
      router.replace('/(tabs)/dashboard');
    } catch {
      // Error is displayed via store
      setConfirmLoading(false);
    }
  }, [confirmPlan, generateAndSaveConfig, reset, user?.id, businessProfile, router]);

  const progressPercent = useMemo(() => {
    if (isComplete) return 100;
    return Math.min(Math.round((questionCount / 7) * 100), 95);
  }, [questionCount, isComplete]);

  const currentQuickReplies = useMemo(() => {
    if (isComplete || isTyping) return [];
    return QUICK_REPLIES_BY_STEP[questionCount] ?? [];
  }, [questionCount, isComplete, isTyping]);

  return (
    <KeyboardAvoidingView style={styles.flex} behavior="padding">
      <View style={[styles.container, { paddingTop: insets.top }]}>
        {/* Header */}
        <View style={styles.header}>
          <View style={styles.headerLeft}>
            <View style={styles.auraAvatarSmall}>
              <Image source={auraLogo} style={styles.auraAvatarImg} contentFit="contain" />
            </View>
            <View>
              <Text style={styles.headerTitle}>AURA</Text>
              <Text style={styles.headerSubtitle}>Configuration personnalisée</Text>
            </View>
          </View>
          <View style={styles.progressContainer}>
            <Text style={styles.progressText}>{progressPercent}%</Text>
            <View style={styles.progressBarBg}>
              <View style={[styles.progressBarFill, { width: `${progressPercent}%` }]} />
            </View>
          </View>
        </View>

        {/* Messages */}
        <ScrollView
          ref={scrollViewRef}
          style={styles.messagesContainer}
          contentContainerStyle={styles.messagesContent}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        >
          {messages.map((message) => (
            <MessageBubble key={message.id} message={message} />
          ))}

          {/* Typing indicator */}
          {isTyping && (
            <View style={styles.typingRow}>
              <View style={styles.typingAvatarWrapper}>
                <Ionicons name="sparkles" size={12} color={Colors.primaryLight} />
              </View>
              <Animated.View style={[styles.typingBubble, { opacity: pulseAnim }]}>
                <View style={styles.typingDots}>
                  <View style={styles.typingDot} />
                  <View style={[styles.typingDot, styles.typingDotDelay1]} />
                  <View style={[styles.typingDot, styles.typingDotDelay2]} />
                </View>
              </Animated.View>
            </View>
          )}

          {/* Business Plan Card */}
          {isComplete && businessProfile && (
            <PlanCard
              profile={businessProfile}
              onConfirm={handleConfirmPlan}
              loading={confirmLoading}
            />
          )}

          {/* Error message */}
          {error && (
            <View style={styles.errorBanner}>
              <Ionicons name="alert-circle" size={16} color={Colors.error} />
              <Text style={styles.errorText}>{error}</Text>
            </View>
          )}
        </ScrollView>

        {/* Quick Replies */}
        {currentQuickReplies.length > 0 && (
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            style={{ flexGrow: 0 }}
            contentContainerStyle={styles.quickRepliesContainer}
          >
            {currentQuickReplies.map((reply) => (
              <Pressable
                key={reply}
                onPress={() => handleQuickReply(reply)}
                style={({ pressed }) => [
                  styles.quickReplyChip,
                  pressed && styles.quickReplyChipPressed,
                ]}
              >
                <Text style={styles.quickReplyText}>{reply}</Text>
              </Pressable>
            ))}
          </ScrollView>
        )}

        {/* Input */}
        {!isComplete && (
          <View style={{ paddingBottom: insets.bottom }}>
            <ChatInput onSend={handleSend} disabled={isTyping} />
          </View>
        )}
      </View>
    </KeyboardAvoidingView>
  );
}

// ─── Message Bubble Component ────────────────────────────────────────────────
function MessageBubble({ message }: { message: OnboardingMessage }) {
  const isUser = message.role === 'user';

  return (
    <View style={[styles.messageRow, isUser ? styles.messageRowUser : styles.messageRowAi]}>
      {!isUser && (
        <View style={styles.msgAvatarWrapper}>
          <Ionicons name="sparkles" size={12} color={Colors.primaryLight} />
        </View>
      )}
      <View style={[styles.messageBubble, isUser ? styles.userBubble : styles.aiBubble]}>
        <Text style={[styles.messageText, isUser ? styles.userText : styles.aiText]}>
          {message.content}
        </Text>
      </View>
    </View>
  );
}

// ─── Plan Card Component ─────────────────────────────────────────────────────
function PlanCard({
  profile,
  onConfirm,
  loading,
}: {
  profile: BusinessProfile;
  onConfirm: () => void;
  loading: boolean;
}) {
  return (
    <View style={styles.planCard}>
      {/* Plan Header */}
      <View style={styles.planHeader}>
        <View style={styles.planIconCircle}>
          <Ionicons name="checkmark-circle" size={24} color={Colors.success} />
        </View>
        <Text style={styles.planTitle}>Votre Plan Personnalisé</Text>
        <Text style={styles.planSubtitle}>
          Basé sur votre profil, voici ce qu&apos;AURA OS va configurer pour vous
        </Text>
      </View>

      {/* Domain */}
      <View style={styles.planSection}>
        <View style={styles.planSectionHeader}>
          <Ionicons name="business-outline" size={16} color={Colors.primaryLight} />
          <Text style={styles.planSectionTitle}>Domaine</Text>
        </View>
        <Text style={styles.planSectionValue}>{profile.domain}</Text>
      </View>

      {/* Company Size */}
      <View style={styles.planSection}>
        <View style={styles.planSectionHeader}>
          <Ionicons name="people-outline" size={16} color={Colors.primaryLight} />
          <Text style={styles.planSectionTitle}>Taille</Text>
        </View>
        <Text style={styles.planSectionValue}>{profile.company_size}</Text>
      </View>

      {/* Recommended Agents */}
      <View style={styles.planSection}>
        <View style={styles.planSectionHeader}>
          <Ionicons name="hardware-chip-outline" size={16} color={Colors.primaryLight} />
          <Text style={styles.planSectionTitle}>Agents IA recommandés</Text>
        </View>
        <View style={styles.planChipRow}>
          {profile.recommended_agents.map((agent, i) => (
            <View key={i} style={styles.planChip}>
              <Ionicons name="flash" size={12} color={Colors.primary} />
              <Text style={styles.planChipText}>{agent}</Text>
            </View>
          ))}
        </View>
      </View>

      {/* KPIs */}
      <View style={styles.planSection}>
        <View style={styles.planSectionHeader}>
          <Ionicons name="analytics-outline" size={16} color={Colors.primaryLight} />
          <Text style={styles.planSectionTitle}>KPIs à suivre</Text>
        </View>
        <View style={styles.planChipRow}>
          {profile.recommended_kpis.map((kpi, i) => (
            <View key={i} style={styles.planChipAlt}>
              <Ionicons name="trending-up" size={12} color={Colors.success} />
              <Text style={styles.planChipTextAlt}>{kpi}</Text>
            </View>
          ))}
        </View>
      </View>

      {/* Goals */}
      <View style={styles.planSection}>
        <View style={styles.planSectionHeader}>
          <Ionicons name="flag-outline" size={16} color={Colors.primaryLight} />
          <Text style={styles.planSectionTitle}>Objectifs identifiés</Text>
        </View>
        {profile.goals.map((goal, i) => (
          <View key={i} style={styles.planGoalRow}>
            <Ionicons name="checkmark" size={14} color={Colors.success} />
            <Text style={styles.planGoalText}>{goal}</Text>
          </View>
        ))}
      </View>

      {/* Confirm Button */}
      <Pressable
        onPress={onConfirm}
        disabled={loading}
        style={({ pressed }) => [
          styles.confirmButton,
          pressed && !loading && styles.confirmButtonPressed,
          loading && styles.confirmButtonDisabled,
        ]}
      >
        {loading ? (
          <ActivityIndicator size="small" color={Colors.white} />
        ) : (
          <>
            <Ionicons name="rocket-outline" size={20} color={Colors.white} />
            <Text style={styles.confirmButtonText}>Commencer</Text>
          </>
        )}
      </Pressable>
    </View>
  );
}

// ─── Styles ──────────────────────────────────────────────────────────────────
const styles = StyleSheet.create({
  flex: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },

  // Header
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
    backgroundColor: Colors.surface,
  },
  headerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
  },
  auraAvatarSmall: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: Colors.accentGlow,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  auraAvatarImg: {
    width: 32,
    height: 32,
  },
  headerTitle: {
    ...Typography.headline,
    color: Colors.textPrimary,
    fontSize: 15,
  },
  headerSubtitle: {
    ...Typography.small,
    color: Colors.textSecondary,
  },
  progressContainer: {
    alignItems: 'flex-end',
    gap: 4,
  },
  progressText: {
    ...Typography.small,
    color: Colors.primaryLight,
    fontFamily: 'Inter_600SemiBold',
    fontVariant: ['tabular-nums'],
  },
  progressBarBg: {
    width: 60,
    height: 4,
    borderRadius: 2,
    backgroundColor: Colors.border,
    overflow: 'hidden',
  },
  progressBarFill: {
    height: '100%',
    borderRadius: 2,
    backgroundColor: Colors.primary,
  },

  // Messages
  messagesContainer: {
    flex: 1,
  },
  messagesContent: {
    padding: Spacing.lg,
    paddingBottom: Spacing['3xl'],
    gap: Spacing.md,
  },

  // Message Row
  messageRow: {
    flexDirection: 'row',
    gap: Spacing.sm,
  },
  messageRowUser: {
    justifyContent: 'flex-end',
  },
  messageRowAi: {
    justifyContent: 'flex-start',
  },
  msgAvatarWrapper: {
    width: 26,
    height: 26,
    borderRadius: 13,
    backgroundColor: Colors.accentGlow,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 4,
  },
  messageBubble: {
    maxWidth: '80%',
    borderRadius: BorderRadius.xl,
    borderCurve: 'continuous',
    paddingVertical: Spacing.md,
    paddingHorizontal: Spacing.lg,
  },
  userBubble: {
    backgroundColor: Colors.primary,
    borderBottomRightRadius: BorderRadius.sm,
  },
  aiBubble: {
    backgroundColor: Colors.surfaceElevated,
    borderWidth: 1,
    borderColor: Colors.border,
    borderBottomLeftRadius: BorderRadius.sm,
  },
  messageText: {
    ...Typography.body,
    lineHeight: 22,
  },
  userText: {
    color: Colors.white,
  },
  aiText: {
    color: Colors.textPrimary,
  },

  // Typing
  typingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
  },
  typingAvatarWrapper: {
    width: 26,
    height: 26,
    borderRadius: 13,
    backgroundColor: Colors.accentGlow,
    alignItems: 'center',
    justifyContent: 'center',
  },
  typingBubble: {
    backgroundColor: Colors.surfaceElevated,
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: BorderRadius.xl,
    borderCurve: 'continuous',
    paddingVertical: Spacing.md,
    paddingHorizontal: Spacing.lg,
  },
  typingDots: {
    flexDirection: 'row',
    gap: 4,
  },
  typingDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: Colors.primaryLight,
  },
  typingDotDelay1: {
    opacity: 0.7,
  },
  typingDotDelay2: {
    opacity: 0.4,
  },

  // Quick Replies
  quickRepliesContainer: {
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.sm,
    gap: Spacing.sm,
  },
  quickReplyChip: {
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.sm,
    borderRadius: BorderRadius.full,
    borderWidth: 1,
    borderColor: Colors.primary,
    backgroundColor: 'rgba(124, 58, 237, 0.08)',
  },
  quickReplyChipPressed: {
    backgroundColor: 'rgba(124, 58, 237, 0.2)',
    transform: [{ scale: 0.95 }],
  },
  quickReplyText: {
    ...Typography.caption,
    color: Colors.primaryLight,
    fontFamily: 'Inter_500Medium',
  },

  // Error
  errorBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    backgroundColor: Colors.errorBg,
    padding: Spacing.md,
    borderRadius: BorderRadius.md,
  },
  errorText: {
    ...Typography.caption,
    color: Colors.error,
    flex: 1,
  },

  // Plan Card
  planCard: {
    backgroundColor: Colors.surface,
    borderWidth: 1,
    borderColor: 'rgba(124, 58, 237, 0.3)',
    borderRadius: BorderRadius['2xl'],
    borderCurve: 'continuous',
    padding: Spacing.xl,
    gap: Spacing.lg,
    marginTop: Spacing.lg,
  },
  planHeader: {
    alignItems: 'center',
    gap: Spacing.sm,
    paddingBottom: Spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },
  planIconCircle: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: Colors.successBg,
    alignItems: 'center',
    justifyContent: 'center',
  },
  planTitle: {
    ...Typography.title2,
    color: Colors.textPrimary,
    textAlign: 'center',
  },
  planSubtitle: {
    ...Typography.caption,
    color: Colors.textSecondary,
    textAlign: 'center',
  },
  planSection: {
    gap: Spacing.sm,
  },
  planSectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
  },
  planSectionTitle: {
    ...Typography.captionMedium,
    color: Colors.textSecondary,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  planSectionValue: {
    ...Typography.bodyMedium,
    color: Colors.textPrimary,
    paddingLeft: Spacing['2xl'],
  },
  planChipRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.sm,
    paddingLeft: Spacing['2xl'],
  },
  planChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.xs,
    borderRadius: BorderRadius.full,
    backgroundColor: 'rgba(124, 58, 237, 0.1)',
    borderWidth: 1,
    borderColor: 'rgba(124, 58, 237, 0.25)',
  },
  planChipText: {
    ...Typography.small,
    color: Colors.primaryLight,
    fontFamily: 'Inter_500Medium',
  },
  planChipAlt: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.xs,
    borderRadius: BorderRadius.full,
    backgroundColor: Colors.successBg,
    borderWidth: 1,
    borderColor: 'rgba(16, 185, 129, 0.25)',
  },
  planChipTextAlt: {
    ...Typography.small,
    color: Colors.success,
    fontFamily: 'Inter_500Medium',
  },
  planGoalRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    paddingLeft: Spacing['2xl'],
  },
  planGoalText: {
    ...Typography.body,
    color: Colors.textPrimary,
    flex: 1,
  },

  // Confirm Button
  confirmButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.sm,
    backgroundColor: Colors.primary,
    borderRadius: BorderRadius.lg,
    borderCurve: 'continuous',
    height: 56,
    marginTop: Spacing.md,
  },
  confirmButtonPressed: {
    opacity: 0.85,
    transform: [{ scale: 0.98 }],
  },
  confirmButtonDisabled: {
    opacity: 0.6,
  },
  confirmButtonText: {
    ...Typography.headline,
    color: Colors.white,
    fontSize: 17,
  },
});
