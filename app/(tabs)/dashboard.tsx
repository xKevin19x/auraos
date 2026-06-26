import { useEffect, useCallback, useMemo } from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  Pressable,
  ActivityIndicator,
  RefreshControl,
} from 'react-native';
import { Image } from 'expo-image';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { useDashboardStore, type DashboardKPI, type QuickAction, type AuraInsight, type ActiveAgent } from '@/store/dashboardStore';
import { Colors, Spacing, BorderRadius, Typography } from '@/lib/theme';

const auraLogo = require('@/assets/aura-logo.png');

export default function DashboardScreen() {
  const insets = useSafeAreaInsets();
  const router = useRouter();

  const {
    userProfile,
    dashboardConfig,
    isLoading,
    error,
    fetchDashboard,
    refresh,
  } = useDashboardStore();

  useEffect(() => {
    fetchDashboard();
  }, [fetchDashboard]);

  const handleRefresh = useCallback(() => {
    refresh();
  }, [refresh]);

  const handleNotifications = useCallback(() => {
    router.push('/(tabs)/reports');
  }, [router]);

  const handleProfileOpen = useCallback(() => {
    router.push('/(tabs)/profile');
  }, [router]);

  const handleQuickAction = useCallback((route: string) => {
    router.push(route as never);
  }, [router]);

  const handleAskAura = useCallback(() => {
    router.push('/(tabs)/chat');
  }, [router]);

  // Compute greeting based on time of day
  const greeting = useMemo(() => {
    const hour = new Date().getHours();
    if (hour < 12) return 'Bonjour';
    if (hour < 18) return 'Bon après-midi';
    return 'Bonsoir';
  }, []);

  // Loading state
  if (isLoading && !dashboardConfig) {
    return (
      <View style={[styles.loadingContainer, { paddingTop: insets.top }]}>
        <ActivityIndicator size="large" color={Colors.primary} />
        <Text style={styles.loadingText}>Chargement de votre tableau de bord...</Text>
      </View>
    );
  }

  // Error state
  if (error && !dashboardConfig) {
    return (
      <View style={[styles.errorContainer, { paddingTop: insets.top }]}>
        <Ionicons name="cloud-offline-outline" size={48} color={Colors.textMuted} />
        <Text style={styles.errorTitle}>Erreur de chargement</Text>
        <Text style={styles.errorMessage}>{error}</Text>
        <Pressable style={styles.retryButton} onPress={handleRefresh}>
          <Text style={styles.retryText}>Réessayer</Text>
        </Pressable>
      </View>
    );
  }

  const config = dashboardConfig;
  const profile = userProfile;

  return (
    <View style={styles.screen}>
      <ScrollView
        style={styles.container}
        contentContainerStyle={[
          styles.content,
          { paddingTop: insets.top + 12, paddingBottom: insets.bottom + 100 },
        ]}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={isLoading}
            onRefresh={handleRefresh}
            tintColor={Colors.primaryLight}
          />
        }
      >
        {/* ─── Top Header Bar ───────────────────────────────────────── */}
        <View style={styles.topBar}>
          <Pressable style={styles.menuButton} onPress={handleProfileOpen}>
            <Ionicons name="menu" size={24} color={Colors.textPrimary} />
          </Pressable>
          <Image source={auraLogo} style={styles.topBarLogo} contentFit="contain" />
          <Pressable style={styles.notifButton} onPress={handleNotifications}>
            <Ionicons name="notifications-outline" size={22} color={Colors.textPrimary} />
            <View style={styles.notifBadge}>
              <Text style={styles.notifBadgeText}>
                {config?.insights.length ?? 0}
              </Text>
            </View>
          </Pressable>
        </View>

        {/* ─── User Greeting ──────────────────────────────────── */}
        <View style={styles.greetingSection}>
          <View style={styles.greetingRow}>
            <View style={styles.greetingLeft}>
              <View style={styles.avatarCircle}>
                {profile?.avatarUrl ? (
                  <Image
                    source={{ uri: profile.avatarUrl }}
                    style={styles.avatarImage}
                    contentFit="cover"
                  />
                ) : (
                  <Text style={styles.avatarInitial}>
                    {(profile?.name ?? 'U').charAt(0).toUpperCase()}
                  </Text>
                )}
              </View>
              <View style={styles.greetingText}>
                <Text style={styles.greetingTitle}>
                  {greeting}, {profile?.name?.split(' ')[0] ?? 'Utilisateur'}
                </Text>
                <Text style={styles.greetingCompany}>{profile?.company ?? 'Mon entreprise'}</Text>
              </View>
            </View>

            {/* Industry badge OR weather widget */}
            {config?.showWeather ? (
              <WeatherWidget />
            ) : (
              <View style={styles.industryBadge}>
                <Ionicons
                  name={(config?.industryIcon ?? 'business-outline') as keyof typeof Ionicons.glyphMap}
                  size={14}
                  color={Colors.primaryLight}
                />
                <Text style={styles.industryLabel} numberOfLines={1}>
                  {config?.industryLabel ?? 'Entreprise'}
                </Text>
              </View>
            )}
          </View>

          {/* Status bar */}
          <View style={styles.statusBar}>
            <View style={styles.statusDot} />
            <Text style={styles.statusText}>Tous les systèmes sont opérationnels</Text>
          </View>
        </View>

        {/* ─── KPI Cards ──────────────────────────────────────── */}
        {config?.kpis && config.kpis.length > 0 && (
          <View style={styles.section}>
            <View style={styles.sectionHeader}>
              <Text style={styles.sectionTitle}>Indicateurs clés</Text>
              <Pressable onPress={() => router.push('/(tabs)/reports')}>
                <Text style={styles.seeAllText}>Voir tout</Text>
              </Pressable>
            </View>
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              style={{ flexGrow: 0 }}
              contentContainerStyle={styles.kpiScrollContent}
            >
              {config.kpis.map((kpi) => (
                <KPICard key={kpi.id} kpi={kpi} />
              ))}
            </ScrollView>
          </View>
        )}

        {/* ─── Quick Actions ──────────────────────────────────── */}
        {config?.quickActions && config.quickActions.length > 0 && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Actions rapides</Text>
            <View style={styles.quickActionsGrid}>
              {config.quickActions.map((action) => (
                <QuickActionCard
                  key={action.id}
                  action={action}
                  onPress={() => handleQuickAction(action.route)}
                />
              ))}
            </View>
          </View>
        )}

        {/* ─── AURA Intelligence Insights ─────────────────────── */}
        {config?.insights && config.insights.length > 0 && (
          <View style={styles.section}>
            <View style={styles.sectionHeader}>
              <View style={styles.sectionTitleRow}>
                <Ionicons name="sparkles" size={16} color={Colors.success} />
                <Text style={styles.sectionTitle}>AURA Intelligence</Text>
              </View>
            </View>
            <View style={styles.insightsContainer}>
              {config.insights.map((insight) => (
                <InsightCard key={insight.id} insight={insight} />
              ))}
            </View>
          </View>
        )}

        {/* ─── Active Agents ──────────────────────────────────── */}
        {config?.activeAgents && config.activeAgents.length > 0 && (
          <View style={styles.section}>
            <View style={styles.sectionHeader}>
              <View style={styles.sectionTitleRow}>
                <Ionicons name="hardware-chip-outline" size={16} color={Colors.primaryLight} />
                <Text style={styles.sectionTitle}>Agents IA actifs</Text>
              </View>
              <Pressable onPress={() => router.push('/(tabs)/agents')}>
                <Text style={styles.seeAllText}>Voir tous</Text>
              </Pressable>
            </View>
            <View style={styles.agentsContainer}>
              {config.activeAgents.map((agent) => (
                <AgentRow key={agent.id} agent={agent} />
              ))}
            </View>
          </View>
        )}

        {/* ─── Goals Progress ─────────────────────────────────── */}
        {profile?.businessProfile?.goals && profile.businessProfile.goals.length > 0 && (
          <View style={styles.section}>
            <View style={styles.sectionHeader}>
              <View style={styles.sectionTitleRow}>
                <Ionicons name="flag-outline" size={16} color={Colors.warning} />
                <Text style={styles.sectionTitle}>Vos objectifs</Text>
              </View>
            </View>
            <View style={styles.goalsContainer}>
              {profile.businessProfile.goals.slice(0, 3).map((goal, index) => (
                <GoalRow key={`goal-${index}`} goal={goal} index={index} />
              ))}
            </View>
          </View>
        )}

        {/* ─── Ask AURA CTA ───────────────────────────────────── */}
        <Pressable
          style={({ pressed }) => [styles.askAuraCard, pressed && styles.askAuraCardPressed]}
          onPress={handleAskAura}
        >
          <View style={styles.askAuraLeft}>
            <View style={styles.askAuraIcon}>
              <Ionicons name="chatbubble-ellipses-outline" size={20} color={Colors.primaryLight} />
            </View>
            <View style={styles.askAuraText}>
              <Text style={styles.askAuraTitle}>Demander à AURA</Text>
              <Text style={styles.askAuraSubtitle}>Posez vos questions, obtenez des analyses</Text>
            </View>
          </View>
          <Ionicons name="chevron-forward" size={18} color={Colors.textMuted} />
        </Pressable>
      </ScrollView>
    </View>
  );
}

// ─── Sub-Components ──────────────────────────────────────────────────────────

function KPICard({ kpi }: { kpi: DashboardKPI }) {
  const changeColor = kpi.changeDirection === 'up'
    ? Colors.success
    : kpi.changeDirection === 'down'
      ? Colors.error
      : Colors.textSecondary;

  const changeIcon = kpi.changeDirection === 'up'
    ? 'trending-up'
    : kpi.changeDirection === 'down'
      ? 'trending-down'
      : 'remove-outline';

  return (
    <View style={styles.kpiCard}>
      <View style={styles.kpiHeader}>
        <View style={[styles.kpiIconCircle, { backgroundColor: `${kpi.color}15` }]}>
          <Ionicons name={kpi.icon as keyof typeof Ionicons.glyphMap} size={16} color={kpi.color} />
        </View>
      </View>
      <Text style={styles.kpiValue} selectable>
        {kpi.value}
        {kpi.unit ? <Text style={styles.kpiUnit}> {kpi.unit}</Text> : null}
      </Text>
      <Text style={styles.kpiLabel} numberOfLines={1}>{kpi.label}</Text>
      <View style={styles.kpiChangeRow}>
        <Ionicons name={changeIcon as keyof typeof Ionicons.glyphMap} size={12} color={changeColor} />
        <Text style={[styles.kpiChangeText, { color: changeColor }]}>{kpi.change}</Text>
      </View>
    </View>
  );
}

function QuickActionCard({ action, onPress }: { action: QuickAction; onPress: () => void }) {
  return (
    <Pressable
      style={({ pressed }) => [styles.quickActionCard, pressed && styles.quickActionPressed]}
      onPress={onPress}
    >
      <View style={[styles.quickActionIcon, { backgroundColor: `${action.color}12` }]}>
        <Ionicons name={action.icon as keyof typeof Ionicons.glyphMap} size={20} color={action.color} />
      </View>
      <Text style={styles.quickActionLabel} numberOfLines={2}>{action.label}</Text>
    </Pressable>
  );
}

function InsightCard({ insight }: { insight: AuraInsight }) {
  const borderColor = insight.type === 'alert'
    ? 'rgba(239, 68, 68, 0.3)'
    : insight.type === 'recommendation'
      ? 'rgba(16, 185, 129, 0.3)'
      : 'rgba(167, 139, 250, 0.3)';

  const accentColor = insight.type === 'alert'
    ? Colors.error
    : insight.type === 'recommendation'
      ? Colors.success
      : Colors.primaryLight;

  return (
    <View style={[styles.insightCard, { borderLeftColor: borderColor, borderColor }]}>
      <View style={styles.insightHeader}>
        <Ionicons name={insight.icon as keyof typeof Ionicons.glyphMap} size={16} color={accentColor} />
        <Text style={[styles.insightTitle, { color: accentColor }]}>{insight.title}</Text>
      </View>
      <Text style={styles.insightMessage}>{insight.message}</Text>
    </View>
  );
}

function AgentRow({ agent }: { agent: ActiveAgent }) {
  const statusColor = agent.status === 'active'
    ? Colors.success
    : agent.status === 'processing'
      ? Colors.warning
      : Colors.textMuted;

  const statusLabel = agent.status === 'active'
    ? 'Actif'
    : agent.status === 'processing'
      ? 'Traitement'
      : 'En veille';

  return (
    <View style={styles.agentRow}>
      <View style={styles.agentIconCircle}>
        <Ionicons name={agent.icon as keyof typeof Ionicons.glyphMap} size={16} color={Colors.primaryLight} />
      </View>
      <View style={styles.agentInfo}>
        <Text style={styles.agentName} numberOfLines={1}>{agent.name}</Text>
        <Text style={styles.agentAction} numberOfLines={1}>{agent.lastAction}</Text>
      </View>
      <View style={styles.agentStatusBadge}>
        <View style={[styles.agentStatusDot, { backgroundColor: statusColor }]} />
        <Text style={[styles.agentStatusText, { color: statusColor }]}>{statusLabel}</Text>
      </View>
    </View>
  );
}

function GoalRow({ goal, index }: { goal: string; index: number }) {
  // Simulated progress for display
  const progressValues = [72, 45, 28];
  const progress = progressValues[index] ?? 50;
  const progressColor = progress >= 60 ? Colors.success : progress >= 40 ? Colors.warning : Colors.primaryLight;

  return (
    <View style={styles.goalRow}>
      <View style={styles.goalInfo}>
        <Text style={styles.goalText} numberOfLines={1}>{goal}</Text>
        <View style={styles.goalProgressBar}>
          <View style={[styles.goalProgressFill, { width: `${progress}%`, backgroundColor: progressColor }]} />
        </View>
      </View>
      <Text style={[styles.goalPercent, { color: progressColor }]}>{progress}%</Text>
    </View>
  );
}

function WeatherWidget() {
  return (
    <View style={styles.weatherWidget}>
      <Ionicons name="sunny" size={18} color="#F59E0B" />
      <Text style={styles.weatherTemp}>28°C</Text>
      <Text style={styles.weatherCondition}>Ensoleillé</Text>
    </View>
  );
}

// ─── Styles ──────────────────────────────────────────────────────────────────
const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  container: {
    flex: 1,
  },
  content: {
    paddingHorizontal: 16,
    gap: 20,
  },

  // Loading / Error
  loadingContainer: {
    flex: 1,
    backgroundColor: Colors.background,
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.lg,
  },
  loadingText: {
    ...Typography.body,
    color: Colors.textSecondary,
  },
  errorContainer: {
    flex: 1,
    backgroundColor: Colors.background,
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.lg,
    paddingHorizontal: Spacing['3xl'],
  },
  errorTitle: {
    ...Typography.title2,
    color: Colors.textPrimary,
  },
  errorMessage: {
    ...Typography.body,
    color: Colors.textSecondary,
    textAlign: 'center',
  },
  retryButton: {
    backgroundColor: Colors.primary,
    paddingHorizontal: Spacing['2xl'],
    paddingVertical: Spacing.md,
    borderRadius: BorderRadius.lg,
    borderCurve: 'continuous',
  },
  retryText: {
    ...Typography.bodyMedium,
    color: Colors.white,
  },

  // Top Bar
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  menuButton: {
    width: 44,
    height: 44,
    alignItems: 'center',
    justifyContent: 'center',
  },
  topBarLogo: {
    width: 44,
    height: 44,
  },
  notifButton: {
    width: 44,
    height: 44,
    alignItems: 'center',
    justifyContent: 'center',
  },
  notifBadge: {
    position: 'absolute',
    top: 6,
    right: 6,
    width: 16,
    height: 16,
    borderRadius: 8,
    backgroundColor: Colors.error,
    alignItems: 'center',
    justifyContent: 'center',
  },
  notifBadgeText: {
    fontSize: 9,
    fontFamily: 'Inter_700Bold',
    color: '#fff',
    fontVariant: ['tabular-nums'],
  },

  // Greeting
  greetingSection: {
    gap: Spacing.md,
  },
  greetingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: Spacing.md,
  },
  greetingLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
    flex: 1,
  },
  avatarCircle: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: Colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  avatarImage: {
    width: 48,
    height: 48,
  },
  avatarInitial: {
    fontSize: 20,
    fontFamily: 'Inter_700Bold',
    color: Colors.white,
  },
  greetingText: {
    flex: 1,
    gap: 2,
  },
  greetingTitle: {
    fontSize: 18,
    fontFamily: 'Inter_700Bold',
    color: Colors.textPrimary,
  },
  greetingCompany: {
    fontSize: 13,
    fontFamily: 'Inter_500Medium',
    color: Colors.textSecondary,
  },
  industryBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: Colors.surface,
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: BorderRadius.full,
    borderCurve: 'continuous',
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    maxWidth: 140,
  },
  industryLabel: {
    fontSize: 11,
    fontFamily: 'Inter_500Medium',
    color: Colors.textSecondary,
  },
  statusBar: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    backgroundColor: Colors.successBg,
    borderRadius: BorderRadius.md,
    borderCurve: 'continuous',
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
  },
  statusDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: Colors.success,
  },
  statusText: {
    fontSize: 12,
    fontFamily: 'Inter_400Regular',
    color: Colors.success,
  },

  // Weather
  weatherWidget: {
    backgroundColor: Colors.surface,
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: BorderRadius.lg,
    borderCurve: 'continuous',
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    alignItems: 'center',
    gap: 2,
  },
  weatherTemp: {
    fontSize: 14,
    fontFamily: 'Inter_700Bold',
    color: Colors.textPrimary,
    fontVariant: ['tabular-nums'],
  },
  weatherCondition: {
    fontSize: 9,
    fontFamily: 'Inter_400Regular',
    color: Colors.textSecondary,
  },

  // Sections
  section: {
    gap: Spacing.md,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  sectionTitle: {
    fontSize: 14,
    fontFamily: 'Inter_600SemiBold',
    color: Colors.textPrimary,
  },
  sectionTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
  },
  seeAllText: {
    fontSize: 12,
    fontFamily: 'Inter_500Medium',
    color: Colors.primaryLight,
  },

  // KPI Cards
  kpiScrollContent: {
    gap: 10,
    paddingRight: 4,
  },
  kpiCard: {
    backgroundColor: Colors.surface,
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: BorderRadius.xl,
    borderCurve: 'continuous',
    padding: 14,
    width: 155,
    gap: 6,
  },
  kpiHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  kpiIconCircle: {
    width: 30,
    height: 30,
    borderRadius: 15,
    alignItems: 'center',
    justifyContent: 'center',
  },
  kpiValue: {
    fontSize: 22,
    fontFamily: 'Inter_700Bold',
    color: Colors.textPrimary,
    fontVariant: ['tabular-nums'],
  },
  kpiUnit: {
    fontSize: 12,
    fontFamily: 'Inter_400Regular',
    color: Colors.textSecondary,
  },
  kpiLabel: {
    fontSize: 11,
    fontFamily: 'Inter_400Regular',
    color: Colors.textSecondary,
  },
  kpiChangeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  kpiChangeText: {
    fontSize: 11,
    fontFamily: 'Inter_500Medium',
    fontVariant: ['tabular-nums'],
  },

  // Quick Actions
  quickActionsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },
  quickActionCard: {
    flexBasis: '47%',
    flexGrow: 1,
    backgroundColor: Colors.surface,
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: BorderRadius.xl,
    borderCurve: 'continuous',
    padding: Spacing.lg,
    gap: Spacing.md,
    alignItems: 'center',
  },
  quickActionPressed: {
    opacity: 0.8,
    transform: [{ scale: 0.97 }],
  },
  quickActionIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  quickActionLabel: {
    fontSize: 12,
    fontFamily: 'Inter_500Medium',
    color: Colors.textPrimary,
    textAlign: 'center',
  },

  // Insights
  insightsContainer: {
    gap: 10,
  },
  insightCard: {
    backgroundColor: Colors.surface,
    borderWidth: 1,
    borderLeftWidth: 3,
    borderRadius: BorderRadius.lg,
    borderCurve: 'continuous',
    padding: Spacing.lg,
    gap: Spacing.sm,
  },
  insightHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
  },
  insightTitle: {
    fontSize: 13,
    fontFamily: 'Inter_600SemiBold',
  },
  insightMessage: {
    fontSize: 13,
    fontFamily: 'Inter_400Regular',
    color: Colors.textPrimary,
    lineHeight: 20,
  },

  // Agents
  agentsContainer: {
    backgroundColor: Colors.surface,
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: BorderRadius.xl,
    borderCurve: 'continuous',
    overflow: 'hidden',
  },
  agentRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
    padding: Spacing.lg,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },
  agentIconCircle: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: Colors.accentGlow,
    alignItems: 'center',
    justifyContent: 'center',
  },
  agentInfo: {
    flex: 1,
    gap: 2,
  },
  agentName: {
    fontSize: 13,
    fontFamily: 'Inter_600SemiBold',
    color: Colors.textPrimary,
  },
  agentAction: {
    fontSize: 11,
    fontFamily: 'Inter_400Regular',
    color: Colors.textSecondary,
  },
  agentStatusBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  agentStatusDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
  },
  agentStatusText: {
    fontSize: 10,
    fontFamily: 'Inter_500Medium',
  },

  // Goals
  goalsContainer: {
    backgroundColor: Colors.surface,
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: BorderRadius.xl,
    borderCurve: 'continuous',
    padding: Spacing.lg,
    gap: Spacing.lg,
  },
  goalRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
  },
  goalInfo: {
    flex: 1,
    gap: 6,
  },
  goalText: {
    fontSize: 13,
    fontFamily: 'Inter_500Medium',
    color: Colors.textPrimary,
  },
  goalProgressBar: {
    height: 4,
    borderRadius: 2,
    backgroundColor: Colors.border,
    overflow: 'hidden',
  },
  goalProgressFill: {
    height: '100%',
    borderRadius: 2,
  },
  goalPercent: {
    fontSize: 13,
    fontFamily: 'Inter_700Bold',
    fontVariant: ['tabular-nums'],
    minWidth: 36,
    textAlign: 'right',
  },

  // Ask AURA CTA
  askAuraCard: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: Colors.surface,
    borderWidth: 1,
    borderColor: 'rgba(124, 58, 237, 0.25)',
    borderRadius: BorderRadius.xl,
    borderCurve: 'continuous',
    padding: Spacing.lg,
  },
  askAuraCardPressed: {
    opacity: 0.85,
    transform: [{ scale: 0.98 }],
  },
  askAuraLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
    flex: 1,
  },
  askAuraIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: Colors.accentGlow,
    alignItems: 'center',
    justifyContent: 'center',
  },
  askAuraText: {
    flex: 1,
    gap: 2,
  },
  askAuraTitle: {
    fontSize: 14,
    fontFamily: 'Inter_600SemiBold',
    color: Colors.textPrimary,
  },
  askAuraSubtitle: {
    fontSize: 11,
    fontFamily: 'Inter_400Regular',
    color: Colors.textSecondary,
  },
});
