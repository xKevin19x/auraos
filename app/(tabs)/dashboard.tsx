import { useMemo } from 'react';
import { View, Text, ScrollView, StyleSheet, Pressable } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { KPICard } from '@/components/dashboard/kpi-card';
import { ActivityItemRow } from '@/components/dashboard/activity-item';
import { Card } from '@/components/ui/card';
import { useAuthStore } from '@/store/authStore';
import { Colors, Typography, Spacing, BorderRadius } from '@/lib/theme';
import type { ActivityItem } from '@/store/types';

const kpis = [
  { id: '1', label: 'Chiffre d\'affaires', value: '47.2k', change: 12, icon: 'trending-up-outline' },
  { id: '2', label: 'Clients actifs', value: '284', change: 8, icon: 'people-outline' },
  { id: '3', label: 'Tâches auto.', value: '1.2k', change: 23, icon: 'checkmark-done-outline' },
  { id: '4', label: 'Temps économisé', value: '86h', change: 15, icon: 'time-outline' },
];

const recentActivity: ActivityItem[] = [
  {
    id: '1',
    title: 'Agent Commercial',
    description: '3 nouveaux leads qualifiés',
    timestamp: '2026-06-24T10:30:00Z',
    type: 'agent',
  },
  {
    id: '2',
    title: 'Rapport hebdomadaire',
    description: 'Rapport de performance généré',
    timestamp: '2026-06-24T09:00:00Z',
    type: 'report',
  },
  {
    id: '3',
    title: 'Agent Support',
    description: 'Connexion API interrompue',
    timestamp: '2026-06-24T08:45:00Z',
    type: 'alert',
  },
  {
    id: '4',
    title: 'Facturation',
    description: '12 factures envoyées automatiquement',
    timestamp: '2026-06-24T07:30:00Z',
    type: 'task',
  },
];

export default function DashboardScreen() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const user = useAuthStore((s) => s.user);
  const firstName = useMemo(() => user?.name?.split(' ')[0] ?? 'Utilisateur', [user?.name]);

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={[
        styles.content,
        { paddingTop: insets.top + Spacing.lg, paddingBottom: insets.bottom + 100 },
      ]}
    >
      {/* Header */}
      <View style={styles.header}>
        <View style={styles.headerLeft}>
          <Text style={styles.greeting}>Bonjour, {firstName}</Text>
          <Text style={styles.date}>Bienvenue sur AURA OS</Text>
        </View>
        <Pressable
          style={styles.notifButton}
          onPress={() => router.push('/(tabs)/chat')}
        >
          <Ionicons name="notifications-outline" size={22} color={Colors.textPrimary} />
          <View style={styles.notifDot} />
        </Pressable>
      </View>

      {/* Quick Action */}
      <Card variant="elevated" style={styles.quickAction}>
        <View style={styles.quickActionContent}>
          <View style={styles.quickActionIcon}>
            <Ionicons name="sparkles" size={20} color={Colors.primaryLight} />
          </View>
          <View style={styles.quickActionText}>
            <Text style={styles.quickActionTitle}>Demander à AURA</Text>
            <Text style={styles.quickActionDesc}>
              Posez une question sur votre activité
            </Text>
          </View>
          <Ionicons name="arrow-forward" size={18} color={Colors.textSecondary} />
        </View>
      </Card>

      {/* KPI Grid */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Performance</Text>
        <View style={styles.kpiGrid}>
          {kpis.map((kpi) => (
            <KPICard
              key={kpi.id}
              label={kpi.label}
              value={kpi.value}
              change={kpi.change}
              icon={kpi.icon}
            />
          ))}
        </View>
      </View>

      {/* Recent Activity */}
      <View style={styles.section}>
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Activité récente</Text>
          <Pressable onPress={() => router.push('/(tabs)/reports')}>
            <Text style={styles.seeAll}>Tout voir</Text>
          </Pressable>
        </View>
        <Card>
          {recentActivity.map((item, index) => (
            <View key={item.id}>
              <ActivityItemRow
                title={item.title}
                description={item.description}
                timestamp={item.timestamp}
                type={item.type}
              />
              {index < recentActivity.length - 1 && <View style={styles.separator} />}
            </View>
          ))}
        </Card>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  content: {
    paddingHorizontal: Spacing.lg,
    gap: Spacing['2xl'],
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  headerLeft: {
    gap: Spacing.xs,
  },
  greeting: {
    ...Typography.title2,
    color: Colors.textPrimary,
  },
  date: {
    ...Typography.caption,
    color: Colors.textSecondary,
  },
  notifButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: Colors.surface,
    borderWidth: 1,
    borderColor: Colors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  notifDot: {
    position: 'absolute',
    top: 10,
    right: 11,
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: Colors.primary,
  },
  quickAction: {
    borderWidth: 1,
    borderColor: Colors.primary,
  },
  quickActionContent: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
  },
  quickActionIcon: {
    width: 40,
    height: 40,
    borderRadius: BorderRadius.md,
    backgroundColor: Colors.accentGlow,
    alignItems: 'center',
    justifyContent: 'center',
  },
  quickActionText: {
    flex: 1,
    gap: 2,
  },
  quickActionTitle: {
    ...Typography.bodyMedium,
    color: Colors.textPrimary,
  },
  quickActionDesc: {
    ...Typography.caption,
    color: Colors.textSecondary,
  },
  section: {
    gap: Spacing.md,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  sectionTitle: {
    ...Typography.headline,
    color: Colors.textPrimary,
  },
  seeAll: {
    ...Typography.caption,
    color: Colors.primaryLight,
  },
  kpiGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.md,
  },
  separator: {
    height: 1,
    backgroundColor: Colors.border,
  },
});
