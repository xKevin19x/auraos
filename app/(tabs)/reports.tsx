import { useState, useCallback } from 'react';
import { View, Text, ScrollView, StyleSheet, Pressable } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { MetricCard } from '@/components/reports/metric-card';
import { Card } from '@/components/ui/card';
import { Colors, Typography, Spacing, BorderRadius } from '@/lib/theme';

const periods = ['7j', '30j', '90j', '12m'] as const;

const metrics = [
  {
    id: '1',
    title: 'Revenus',
    value: '47.2k',
    subtitle: '+12% vs mois dernier',
    icon: 'cash-outline',
    color: Colors.success,
  },
  {
    id: '2',
    title: 'Conversion',
    value: '3.8%',
    subtitle: '+0.5 pts ce mois',
    icon: 'swap-horizontal-outline',
    color: Colors.primaryLight,
  },
  {
    id: '3',
    title: 'Satisfaction',
    value: '4.6/5',
    subtitle: 'Basé sur 142 avis',
    icon: 'star-outline',
    color: Colors.warning,
  },
  {
    id: '4',
    title: 'Rétention',
    value: '89%',
    subtitle: 'Taux de rétention mensuel',
    icon: 'refresh-outline',
    color: Colors.accent,
  },
];

const insights = [
  {
    id: '1',
    title: 'Pic de demandes le mardi',
    description:
      'Vos clients sont 34% plus actifs le mardi. Planifiez vos campagnes en conséquence.',
    icon: 'trending-up',
    color: Colors.success,
  },
  {
    id: '2',
    title: 'Agent Marketing sous-utilisé',
    description:
      "L’agent Marketing n’a traité que 12 tâches cette semaine contre 45 en moyenne.",
    icon: 'warning-outline',
    color: Colors.warning,
  },
  {
    id: '3',
    title: 'Opportunité de cross-sell',
    description:
      '28 clients ont un profil compatible avec votre offre premium.',
    icon: 'bulb-outline',
    color: Colors.primaryLight,
  },
];

export default function ReportsScreen() {
  const insets = useSafeAreaInsets();
  const [selectedPeriod, setSelectedPeriod] = useState(1);

  const handlePeriodChange = useCallback((index: number) => {
    setSelectedPeriod(index);
  }, []);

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
        <Text style={styles.title}>Rapports</Text>
        <Text style={styles.subtitle}>{"Vue d'ensemble de votre activité"}</Text>
      </View>

      {/* Period selector */}
      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ flexGrow: 0 }}>
        <View style={styles.periodRow}>
          {periods.map((period, index) => (
            <Pressable
              key={period}
              style={[styles.periodChip, index === selectedPeriod && styles.periodChipActive]}
              onPress={() => handlePeriodChange(index)}
            >
              <Text
                style={[
                  styles.periodText,
                  index === selectedPeriod && styles.periodTextActive,
                ]}
              >
                {period}
              </Text>
            </Pressable>
          ))}
        </View>
      </ScrollView>

      {/* Metrics Grid */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Métriques clés</Text>
        <View style={styles.metricsGrid}>
          {metrics.map((metric) => (
            <MetricCard
              key={metric.id}
              title={metric.title}
              value={metric.value}
              subtitle={metric.subtitle}
              icon={metric.icon}
              color={metric.color}
            />
          ))}
        </View>
      </View>

      {/* Chart placeholder */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Tendance revenus</Text>
        <Card>
          <View style={styles.chartPlaceholder}>
            <View style={styles.chartBars}>
              {[40, 60, 35, 80, 55, 90, 70].map((height, i) => (
                <View key={i} style={styles.chartBarContainer}>
                  <View
                    style={[
                      styles.chartBar,
                      { height: `${height}%` },
                      i === 5 && styles.chartBarActive,
                    ]}
                  />
                  <Text style={styles.chartLabel}>
                    {['L', 'M', 'M', 'J', 'V', 'S', 'D'][i]}
                  </Text>
                </View>
              ))}
            </View>
          </View>
        </Card>
      </View>

      {/* Insights */}
      <View style={styles.section}>
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Insights AURA</Text>
          <Ionicons name="sparkles" size={16} color={Colors.primaryLight} />
        </View>
        <View style={styles.insightList}>
          {insights.map((insight) => (
            <Card key={insight.id}>
              <View style={styles.insightContent}>
                <View style={[styles.insightIcon, { backgroundColor: `${insight.color}20` }]}>
                  <Ionicons
                    name={insight.icon as keyof typeof Ionicons.glyphMap}
                    size={18}
                    color={insight.color}
                  />
                </View>
                <View style={styles.insightText}>
                  <Text style={styles.insightTitle}>{insight.title}</Text>
                  <Text style={styles.insightDesc}>{insight.description}</Text>
                </View>
              </View>
            </Card>
          ))}
        </View>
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
    gap: Spacing.xs,
  },
  title: {
    ...Typography.title,
    color: Colors.textPrimary,
  },
  subtitle: {
    ...Typography.body,
    color: Colors.textSecondary,
  },
  periodRow: {
    flexDirection: 'row',
    gap: Spacing.sm,
    paddingVertical: Spacing.xs,
  },
  periodChip: {
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.sm,
    borderRadius: BorderRadius.full,
    backgroundColor: Colors.surface,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  periodChipActive: {
    backgroundColor: Colors.primary,
    borderColor: Colors.primary,
  },
  periodText: {
    ...Typography.captionMedium,
    color: Colors.textSecondary,
  },
  periodTextActive: {
    color: Colors.white,
  },
  section: {
    gap: Spacing.md,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
  },
  sectionTitle: {
    ...Typography.headline,
    color: Colors.textPrimary,
  },
  metricsGrid: {
    gap: Spacing.md,
  },
  chartPlaceholder: {
    height: 160,
    justifyContent: 'flex-end',
  },
  chartBars: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-end',
    height: 130,
    gap: Spacing.sm,
  },
  chartBarContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'flex-end',
    height: '100%',
    gap: Spacing.xs,
  },
  chartBar: {
    width: '60%',
    backgroundColor: Colors.borderLight,
    borderRadius: BorderRadius.sm,
    borderCurve: 'continuous',
    minHeight: 8,
  },
  chartBarActive: {
    backgroundColor: Colors.primary,
  },
  chartLabel: {
    ...Typography.small,
    color: Colors.textMuted,
  },
  insightList: {
    gap: Spacing.md,
  },
  insightContent: {
    flexDirection: 'row',
    gap: Spacing.md,
    alignItems: 'flex-start',
  },
  insightIcon: {
    width: 36,
    height: 36,
    borderRadius: BorderRadius.md,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 2,
  },
  insightText: {
    flex: 1,
    gap: Spacing.xs,
  },
  insightTitle: {
    ...Typography.bodyMedium,
    color: Colors.textPrimary,
  },
  insightDesc: {
    ...Typography.caption,
    color: Colors.textSecondary,
    lineHeight: 18,
  },
});
