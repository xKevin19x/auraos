import { useCallback } from 'react';
import { View, Text, ScrollView, StyleSheet, Pressable } from 'react-native';
import { Image } from 'expo-image';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { Colors } from '@/lib/theme';
import { Svg, Path, Circle, Polyline } from 'react-native-svg';

const auraLogo = require('@/assets/aura-logo.png');

// ─── KPI Data ────────────────────────────────────────────────────────────────
const kpiCards = [
  {
    label: 'Chiffre d\'affaires (mois)',
    value: '12,45M',
    unit: 'FCFA',
    change: '18,6% vs mois dernier',
    color: '#10B981',
  },
  {
    label: 'Production du jour',
    value: '24,8',
    unit: 'Tonnes',
    change: '12,4% vs hier',
    color: '#F59E0B',
  },
  {
    label: 'Surface cultivée',
    value: '520',
    unit: 'ha',
    change: '2 nouvelles parcelles',
    color: '#3B82F6',
  },
  {
    label: 'Rendement moyen',
    value: '4,2',
    unit: 'T/ha',
    change: '7,1% vs saison passée',
    color: '#A78BFA',
  },
];

const miniKpis = [
  { label: 'Animaux en bonne santé', value: '642', extra: '/ 700', subtitle: '92% du troupeau', icon: 'fitness' as const, iconColor: '#3B82F6' },
  { label: 'Alertes actives', value: '7', extra: '', subtitle: 'Voir les alertes', icon: 'warning' as const, iconColor: '#F59E0B', hasLink: true },
  { label: 'Tâches en cours', value: '12', extra: '', subtitle: 'Voir toutes', icon: 'briefcase' as const, iconColor: '#3B82F6', hasLink: true },
  { label: 'Agents IA actifs', value: '9', extra: '', subtitle: 'Voir tous', icon: 'hardware-chip' as const, iconColor: '#A78BFA', hasLink: true },
];

const tasks = [
  { title: 'Irrigation parcelle 8 (Maïs)', badge: 'Urgent', badgeColor: '#EF4444' },
  { title: 'Traitement tomates - Parcelle 3', badge: 'Important', badgeColor: '#F59E0B' },
  { title: 'Révision tracteur T-24', badge: 'Important', badgeColor: '#F59E0B' },
  { title: 'Vaccination troupeau bovin', badge: 'Planifié', badgeColor: '#3B82F6' },
  { title: 'Livraison engrais commandés', badge: 'Planifié', badgeColor: '#3B82F6' },
];

const donutData = [
  { label: 'Maïs', value: 35.4, pct: '40%', color: '#3B82F6' },
  { label: 'Riz', value: 18.7, pct: '21%', color: '#10B981' },
  { label: 'Tomates', value: 14.3, pct: '16%', color: '#F59E0B' },
  { label: 'Oignons', value: 9.6, pct: '11%', color: '#EC4899' },
  { label: 'Mangues', value: 6.1, pct: '7%', color: '#A78BFA' },
  { label: 'Autres', value: 3.5, pct: '5%', color: '#6B7280' },
];

// ─── Mini Chart Component ────────────────────────────────────────────────────
function SparklineChart({ color }: { color: string }) {
  const points = [
    [0, 28], [8, 24], [16, 26], [24, 18], [32, 20], [40, 14], [48, 16], [56, 10], [64, 12], [72, 6], [80, 8],
  ];
  const pathData = points.map((p, i) => `${i === 0 ? 'M' : 'L'}${p[0]},${p[1]}`).join(' ');

  return (
    <Svg width={80} height={30} viewBox="0 0 80 30">
      <Path d={pathData} stroke={color} strokeWidth={2} fill="none" strokeLinecap="round" strokeLinejoin="round" />
    </Svg>
  );
}

// ─── Donut Chart Component ───────────────────────────────────────────────────
function DonutChart() {
  const total = 87.6;
  const radius = 40;
  const strokeWidth = 14;
  const center = 50;
  const circumference = 2 * Math.PI * radius;

  let cumulativePercent = 0;
  const segments = donutData.map((item) => {
    const percent = item.value / total;
    const offset = circumference * cumulativePercent;
    const length = circumference * percent;
    cumulativePercent += percent;
    return { ...item, offset, length };
  });

  return (
    <View style={donutStyles.container}>
      <Svg width={100} height={100} viewBox="0 0 100 100">
        {segments.map((seg, i) => (
          <Circle
            key={i}
            cx={center}
            cy={center}
            r={radius}
            fill="none"
            stroke={seg.color}
            strokeWidth={strokeWidth}
            strokeDasharray={`${seg.length} ${circumference - seg.length}`}
            strokeDashoffset={-seg.offset}
            strokeLinecap="butt"
            transform={`rotate(-90 ${center} ${center})`}
          />
        ))}
      </Svg>
      <View style={donutStyles.centerLabel}>
        <Text style={donutStyles.centerValue}>87,6</Text>
        <Text style={donutStyles.centerUnit}>Tonnes</Text>
      </View>
    </View>
  );
}

// ─── Line Chart Component ────────────────────────────────────────────────────
function RevenueChart() {
  const revenuePoints = '0,60 15,55 30,50 45,45 60,35 75,30 90,25 105,20 120,22 135,18 150,15';
  const expensePoints = '0,75 15,72 30,70 45,68 60,65 75,62 90,58 105,55 120,52 135,50 150,48';

  return (
    <View style={chartStyles.lineChartContainer}>
      <View style={chartStyles.yAxis}>
        <Text style={chartStyles.axisLabel}>30M</Text>
        <Text style={chartStyles.axisLabel}>20M</Text>
        <Text style={chartStyles.axisLabel}>10M</Text>
        <Text style={chartStyles.axisLabel}>0</Text>
      </View>
      <View style={chartStyles.chartArea}>
        <Svg width="100%" height={80} viewBox="0 0 150 80" preserveAspectRatio="none">
          <Polyline points={revenuePoints} fill="none" stroke="#10B981" strokeWidth={1.5} />
          <Polyline points={expensePoints} fill="none" stroke="#EF4444" strokeWidth={1.5} />
        </Svg>
        <View style={chartStyles.xAxis}>
          <Text style={chartStyles.axisLabel}>Jan</Text>
          <Text style={chartStyles.axisLabel}>Mar</Text>
          <Text style={chartStyles.axisLabel}>Mai</Text>
          <Text style={chartStyles.axisLabel}>Juil</Text>
          <Text style={chartStyles.axisLabel}>Sept</Text>
          <Text style={chartStyles.axisLabel}>Nov</Text>
        </View>
      </View>
    </View>
  );
}

// ─── Main Dashboard Component ────────────────────────────────────────────────
export default function DashboardScreen() {
  const insets = useSafeAreaInsets();
  const router = useRouter();

  const handleNotifications = useCallback(() => {
    router.push('/(tabs)/reports');
  }, [router]);

  const handleMenuOpen = useCallback(() => {
    router.push('/(tabs)/profile');
  }, [router]);

  const handleViewDetails = useCallback(() => {
    router.push('/(tabs)/chat');
  }, [router]);

  const handleViewCalendar = useCallback(() => {
    router.push('/(tabs)/agents');
  }, [router]);

  const handleViewStocks = useCallback(() => {
    router.push('/(tabs)/reports');
  }, [router]);

  return (
    <View style={styles.screen}>
      <ScrollView
        style={styles.container}
        contentContainerStyle={[
          styles.content,
          { paddingTop: insets.top + 12, paddingBottom: insets.bottom + 100 },
        ]}
        showsVerticalScrollIndicator={false}
      >
        {/* ─── Top Header Bar ───────────────────────────────────────── */}
        <View style={styles.topBar}>
          <Pressable style={styles.menuButton} onPress={handleMenuOpen}>
            <Ionicons name="menu" size={24} color={Colors.textPrimary} />
          </Pressable>
          <Image source={auraLogo} style={styles.topBarLogo} contentFit="contain" />
          <Pressable style={styles.notifButton} onPress={handleNotifications}>
            <Ionicons name="notifications-outline" size={22} color={Colors.textPrimary} />
            <View style={styles.notifBadge}>
              <Text style={styles.notifBadgeText}>3</Text>
            </View>
          </Pressable>
        </View>

        {/* ─── User Greeting + Weather ──────────────────────────────── */}
        <View style={styles.greetingRow}>
          <View style={styles.greetingLeft}>
            <View style={styles.avatarCircle}>
              <Ionicons name="person" size={28} color="#6B7280" />
            </View>
            <View style={styles.greetingText}>
              <Text style={styles.greetingTitle}>Bonjour, Kevin</Text>
              <Text style={styles.greetingSubtitle}>Bienvenue sur AgriNova Faso</Text>
              <Text style={styles.greetingDesc}>Toutes les opérations sont sous contrôle.</Text>
            </View>
          </View>
          <View style={styles.weatherWidget}>
            <Ionicons name="sunny" size={20} color="#F59E0B" />
            <Text style={styles.weatherTemp}>28°C</Text>
            <Text style={styles.weatherCondition}>Ensoleillé</Text>
            <Text style={styles.weatherLocation}>Komsliga, Burkina Faso</Text>
          </View>
        </View>

        {/* ─── KPI Cards Row 1 ──────────────────────────────────────── */}
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ flexGrow: 0 }} contentContainerStyle={styles.kpiRow}>
          {kpiCards.map((kpi, index) => (
            <View key={index} style={styles.kpiCard}>
              <Text style={styles.kpiLabel}>{kpi.label}</Text>
              <Text style={styles.kpiValue}>{kpi.value}</Text>
              <Text style={styles.kpiUnit}>{kpi.unit}</Text>
              <View style={styles.kpiChangeRow}>
                <Ionicons name="trending-up" size={12} color="#10B981" />
                <Text style={styles.kpiChange}>{kpi.change}</Text>
              </View>
              <View style={styles.kpiChart}>
                <SparklineChart color={kpi.color} />
              </View>
            </View>
          ))}
        </ScrollView>

        {/* ─── KPI Cards Row 2 (Mini) ───────────────────────────────── */}
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ flexGrow: 0 }} contentContainerStyle={styles.kpiRow}>
          {miniKpis.map((kpi, index) => (
            <View key={index} style={styles.miniKpiCard}>
              <View style={styles.miniKpiHeader}>
                <View style={[styles.miniKpiIcon, { backgroundColor: `${kpi.iconColor}15` }]}>
                  <Ionicons name={kpi.icon} size={14} color={kpi.iconColor} />
                </View>
                <Text style={styles.miniKpiLabel} numberOfLines={2}>{kpi.label}</Text>
              </View>
              <View style={styles.miniKpiValueRow}>
                <Text style={styles.miniKpiValue}>{kpi.value}</Text>
                {kpi.extra ? <Text style={styles.miniKpiExtra}>{kpi.extra}</Text> : null}
              </View>
              <Text style={[styles.miniKpiSubtitle, kpi.hasLink && styles.linkText]}>
                {kpi.subtitle}{kpi.hasLink ? ' >' : ''}
              </Text>
            </View>
          ))}
        </ScrollView>

        {/* ─── AURA Intelligence ────────────────────────────────────── */}
        <View style={styles.auraCard}>
          <View style={styles.auraCardHeader}>
            <View style={styles.auraCardTitle}>
              <Ionicons name="sparkles" size={18} color="#10B981" />
              <Text style={styles.auraCardTitleText}>AURA Intelligence</Text>
            </View>
            <View style={styles.auraBadge}>
              <Text style={styles.auraBadgeText}>Recommandation</Text>
            </View>
          </View>
          <View style={styles.auraCardBody}>
            <Text style={styles.auraCardMessage}>
              Les parcelles Nord présentent une baisse d&apos;humidité de 18%.
              Une irrigation est recommandée dans les prochaines 24h.
            </Text>
            <Pressable onPress={handleViewDetails}>
              <Text style={styles.linkText}>Voir détails {'>'}</Text>
            </Pressable>
          </View>
        </View>

        {/* ─── Charts Section ───────────────────────────────────────── */}
        <View style={styles.chartsRow}>
          {/* Donut Chart */}
          <View style={[styles.chartCard, { flex: 1 }]}>
            <Text style={styles.chartTitle}>Production par culture <Text style={styles.chartTitleLight}>(tonnes)</Text></Text>
            <View style={styles.donutSection}>
              <DonutChart />
              <View style={styles.legendColumn}>
                {donutData.map((item, i) => (
                  <View key={i} style={styles.legendItem}>
                    <View style={[styles.legendDot, { backgroundColor: item.color }]} />
                    <Text style={styles.legendLabel}>{item.label}</Text>
                    <Text style={styles.legendValue}>{item.value} ({item.pct})</Text>
                  </View>
                ))}
              </View>
            </View>
          </View>

          {/* Revenue Chart */}
          <View style={[styles.chartCard, { flex: 1 }]}>
            <View style={styles.revenueHeader}>
              <Text style={styles.chartTitle}>Revenus vs Dépenses</Text>
              <View style={styles.dropdownPill}>
                <Text style={styles.dropdownText}>Cette année</Text>
                <Ionicons name="chevron-down" size={12} color={Colors.textSecondary} />
              </View>
            </View>
            <View style={styles.chartLegendRow}>
              <View style={styles.chartLegendItem}>
                <View style={[styles.chartLegendLine, { backgroundColor: '#10B981' }]} />
                <Text style={styles.chartLegendLabel}>Revenus</Text>
              </View>
              <View style={styles.chartLegendItem}>
                <View style={[styles.chartLegendLine, { backgroundColor: '#EF4444' }]} />
                <Text style={styles.chartLegendLabel}>Dépenses</Text>
              </View>
            </View>
            <RevenueChart />
          </View>
        </View>

        {/* ─── Tasks & Events ───────────────────────────────────────── */}
        <View style={styles.chartsRow}>
          {/* Tasks */}
          <View style={[styles.chartCard, { flex: 1 }]}>
            <Text style={styles.chartTitle}>Tâches prioritaires</Text>
            <View style={styles.tasksList}>
              {tasks.map((task, i) => (
                <View key={i} style={styles.taskItem}>
                  <View style={styles.taskCheckbox}>
                    <Ionicons name="checkbox-outline" size={18} color={Colors.textMuted} />
                  </View>
                  <Text style={styles.taskText} numberOfLines={1}>{task.title}</Text>
                  <View style={[styles.taskBadge, { backgroundColor: `${task.badgeColor}18`, borderColor: `${task.badgeColor}40` }]}>
                    <Text style={[styles.taskBadgeText, { color: task.badgeColor }]}>{task.badge}</Text>
                  </View>
                </View>
              ))}
            </View>
          </View>

          {/* Next Event */}
          <View style={[styles.chartCard, { flex: 1 }]}>
            <View style={styles.eventHeader}>
              <Ionicons name="calendar-outline" size={16} color={Colors.textSecondary} />
              <Text style={styles.chartTitle}>Prochain événement</Text>
            </View>
            <View style={styles.eventCard}>
              <View style={styles.eventDateBlock}>
                <Text style={styles.eventDateDay}>15</Text>
                <Text style={styles.eventDateMonth}>MAI</Text>
              </View>
              <View style={styles.eventDetails}>
                <Text style={styles.eventTitle}>Récolte Maïs – Parcelle 12</Text>
                <Text style={styles.eventTime}>07:00 - 17:00</Text>
                <Text style={styles.eventInfo}>Récolte prévue sur 12 ha</Text>
                <Text style={styles.eventInfo}>Équipe: 18 personnes</Text>
              </View>
            </View>
            <Pressable onPress={handleViewCalendar}>
              <Text style={styles.linkText}>Voir calendrier {'>'}</Text>
            </Pressable>
          </View>
        </View>

        {/* ─── Stocks Section ───────────────────────────────────────── */}
        <View style={styles.stocksCard}>
          <View style={styles.stocksHeader}>
            <View style={styles.stocksTitle}>
              <Ionicons name="lock-closed" size={14} color={Colors.textSecondary} />
              <Text style={styles.chartTitle}>Stocks critiques</Text>
            </View>
            <Pressable onPress={handleViewStocks}>
              <Text style={styles.linkText}>Voir tout {'>'}</Text>
            </Pressable>
          </View>
          {/* Stock item 1 */}
          <View style={styles.stockItem}>
            <View style={styles.stockItemLeft}>
              <Ionicons name="cube-outline" size={16} color={Colors.textMuted} />
              <View>
                <Text style={styles.stockName}>Engrais NPK 20-10-10</Text>
                <Text style={styles.stockMinimum}>Stock minimum: 200 kg</Text>
              </View>
            </View>
            <Text style={styles.stockValueCritical}>120 kg</Text>
          </View>
          <View style={styles.stockBar}>
            <View style={[styles.stockBarFill, { width: '60%', backgroundColor: '#EF4444' }]} />
          </View>
          {/* Stock item 2 */}
          <View style={[styles.stockItem, { marginTop: 12 }]}>
            <View style={styles.stockItemLeft}>
              <Ionicons name="cube-outline" size={16} color={Colors.textMuted} />
              <View>
                <Text style={styles.stockName}>Semences de Maïs</Text>
                <Text style={styles.stockMinimum}>Stock minimum: 100 kg</Text>
              </View>
            </View>
            <Text style={styles.stockValueCritical}>35 kg</Text>
          </View>
          <View style={styles.stockBar}>
            <View style={[styles.stockBarFill, { width: '35%', backgroundColor: '#EF4444' }]} />
          </View>
        </View>
      </ScrollView>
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
    paddingHorizontal: 14,
    gap: 16,
  },

  // Top Bar
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 4,
  },
  menuButton: {
    width: 40,
    height: 40,
    alignItems: 'center',
    justifyContent: 'center',
  },
  topBarLogo: {
    width: 44,
    height: 44,
  },
  notifButton: {
    width: 40,
    height: 40,
    alignItems: 'center',
    justifyContent: 'center',
  },
  notifBadge: {
    position: 'absolute',
    top: 4,
    right: 4,
    width: 16,
    height: 16,
    borderRadius: 8,
    backgroundColor: '#EF4444',
    alignItems: 'center',
    justifyContent: 'center',
  },
  notifBadgeText: {
    fontSize: 9,
    fontFamily: 'Inter_700Bold',
    color: '#fff',
  },

  // Greeting
  greetingRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: 8,
  },
  greetingLeft: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 12,
    flex: 1,
  },
  avatarCircle: {
    width: 52,
    height: 52,
    borderRadius: 26,
    backgroundColor: Colors.surface,
    borderWidth: 2,
    borderColor: Colors.border,
    alignItems: 'center',
    justifyContent: 'center',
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
  greetingSubtitle: {
    fontSize: 13,
    fontFamily: 'Inter_500Medium',
    color: '#10B981',
  },
  greetingDesc: {
    fontSize: 12,
    fontFamily: 'Inter_400Regular',
    color: Colors.textSecondary,
    marginTop: 2,
  },
  weatherWidget: {
    backgroundColor: Colors.surface,
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: 12,
    borderCurve: 'continuous',
    padding: 10,
    alignItems: 'center',
    gap: 2,
    minWidth: 100,
  },
  weatherTemp: {
    fontSize: 16,
    fontFamily: 'Inter_700Bold',
    color: Colors.textPrimary,
  },
  weatherCondition: {
    fontSize: 10,
    fontFamily: 'Inter_400Regular',
    color: Colors.textSecondary,
  },
  weatherLocation: {
    fontSize: 9,
    fontFamily: 'Inter_400Regular',
    color: Colors.textMuted,
  },

  // KPI Row
  kpiRow: {
    gap: 10,
    paddingHorizontal: 2,
  },
  kpiCard: {
    backgroundColor: Colors.surface,
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: 14,
    borderCurve: 'continuous',
    padding: 14,
    width: 160,
    gap: 4,
  },
  kpiLabel: {
    fontSize: 11,
    fontFamily: 'Inter_400Regular',
    color: Colors.textSecondary,
  },
  kpiValue: {
    fontSize: 26,
    fontFamily: 'Inter_700Bold',
    color: Colors.textPrimary,
  },
  kpiUnit: {
    fontSize: 12,
    fontFamily: 'Inter_400Regular',
    color: Colors.textSecondary,
    marginTop: -2,
  },
  kpiChangeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginTop: 4,
  },
  kpiChange: {
    fontSize: 10,
    fontFamily: 'Inter_400Regular',
    color: '#10B981',
  },
  kpiChart: {
    marginTop: 8,
  },

  // Mini KPI
  miniKpiCard: {
    backgroundColor: Colors.surface,
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: 14,
    borderCurve: 'continuous',
    padding: 12,
    width: 150,
    gap: 6,
  },
  miniKpiHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  miniKpiIcon: {
    width: 24,
    height: 24,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  miniKpiLabel: {
    fontSize: 10,
    fontFamily: 'Inter_500Medium',
    color: Colors.textSecondary,
    flex: 1,
  },
  miniKpiValueRow: {
    flexDirection: 'row',
    alignItems: 'baseline',
    gap: 4,
  },
  miniKpiValue: {
    fontSize: 22,
    fontFamily: 'Inter_700Bold',
    color: Colors.textPrimary,
  },
  miniKpiExtra: {
    fontSize: 14,
    fontFamily: 'Inter_400Regular',
    color: Colors.textSecondary,
  },
  miniKpiSubtitle: {
    fontSize: 11,
    fontFamily: 'Inter_400Regular',
    color: Colors.textSecondary,
  },

  // AURA Intelligence
  auraCard: {
    backgroundColor: Colors.surface,
    borderWidth: 1,
    borderColor: 'rgba(16, 185, 129, 0.2)',
    borderRadius: 16,
    borderCurve: 'continuous',
    overflow: 'hidden',
  },
  auraCardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 14,
    paddingBottom: 0,
  },
  auraCardTitle: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  auraCardTitleText: {
    fontSize: 14,
    fontFamily: 'Inter_600SemiBold',
    color: '#10B981',
  },
  auraBadge: {
    borderWidth: 1,
    borderColor: 'rgba(167, 139, 250, 0.4)',
    borderRadius: 12,
    paddingHorizontal: 10,
    paddingVertical: 4,
  },
  auraBadgeText: {
    fontSize: 10,
    fontFamily: 'Inter_500Medium',
    color: '#A78BFA',
  },
  auraCardBody: {
    padding: 14,
    gap: 10,
  },
  auraCardMessage: {
    fontSize: 13,
    fontFamily: 'Inter_400Regular',
    color: Colors.textPrimary,
    lineHeight: 20,
  },

  // Link text
  linkText: {
    fontSize: 12,
    fontFamily: 'Inter_500Medium',
    color: '#10B981',
  },

  // Charts
  chartsRow: {
    flexDirection: 'row',
    gap: 10,
  },
  chartCard: {
    backgroundColor: Colors.surface,
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: 14,
    borderCurve: 'continuous',
    padding: 12,
    gap: 10,
  },
  chartTitle: {
    fontSize: 12,
    fontFamily: 'Inter_600SemiBold',
    color: Colors.textPrimary,
  },
  chartTitleLight: {
    fontFamily: 'Inter_400Regular',
    color: Colors.textSecondary,
  },
  donutSection: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  legendColumn: {
    flex: 1,
    gap: 4,
  },
  legendItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  legendDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
  },
  legendLabel: {
    fontSize: 9,
    fontFamily: 'Inter_500Medium',
    color: Colors.textPrimary,
  },
  legendValue: {
    fontSize: 9,
    fontFamily: 'Inter_400Regular',
    color: Colors.textSecondary,
    marginLeft: 'auto',
  },

  // Revenue
  revenueHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  dropdownPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: Colors.surfaceElevated,
    borderRadius: 8,
    paddingHorizontal: 8,
    paddingVertical: 4,
  },
  dropdownText: {
    fontSize: 9,
    fontFamily: 'Inter_400Regular',
    color: Colors.textSecondary,
  },
  chartLegendRow: {
    flexDirection: 'row',
    gap: 12,
  },
  chartLegendItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  chartLegendLine: {
    width: 12,
    height: 2,
    borderRadius: 1,
  },
  chartLegendLabel: {
    fontSize: 9,
    fontFamily: 'Inter_400Regular',
    color: Colors.textSecondary,
  },

  // Tasks
  tasksList: {
    gap: 8,
  },
  taskItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  taskCheckbox: {
    width: 20,
    height: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  taskText: {
    flex: 1,
    fontSize: 11,
    fontFamily: 'Inter_400Regular',
    color: Colors.textPrimary,
  },
  taskBadge: {
    borderWidth: 1,
    borderRadius: 8,
    paddingHorizontal: 6,
    paddingVertical: 2,
  },
  taskBadgeText: {
    fontSize: 9,
    fontFamily: 'Inter_500Medium',
  },

  // Events
  eventHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  eventCard: {
    flexDirection: 'row',
    gap: 10,
    backgroundColor: Colors.surfaceElevated,
    borderRadius: 10,
    borderCurve: 'continuous',
    padding: 10,
  },
  eventDateBlock: {
    backgroundColor: 'rgba(124, 58, 237, 0.12)',
    borderRadius: 8,
    borderCurve: 'continuous',
    paddingVertical: 6,
    paddingHorizontal: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  eventDateDay: {
    fontSize: 20,
    fontFamily: 'Inter_700Bold',
    color: Colors.textPrimary,
  },
  eventDateMonth: {
    fontSize: 9,
    fontFamily: 'Inter_600SemiBold',
    color: Colors.primaryLight,
    textTransform: 'uppercase',
  },
  eventDetails: {
    flex: 1,
    gap: 2,
  },
  eventTitle: {
    fontSize: 11,
    fontFamily: 'Inter_600SemiBold',
    color: Colors.textPrimary,
  },
  eventTime: {
    fontSize: 10,
    fontFamily: 'Inter_400Regular',
    color: Colors.textSecondary,
  },
  eventInfo: {
    fontSize: 10,
    fontFamily: 'Inter_400Regular',
    color: Colors.textMuted,
  },

  // Stocks
  stocksCard: {
    backgroundColor: Colors.surface,
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: 14,
    borderCurve: 'continuous',
    padding: 14,
    gap: 8,
  },
  stocksHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  stocksTitle: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  stockItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  stockItemLeft: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 8,
    flex: 1,
  },
  stockName: {
    fontSize: 12,
    fontFamily: 'Inter_500Medium',
    color: Colors.textPrimary,
  },
  stockMinimum: {
    fontSize: 10,
    fontFamily: 'Inter_400Regular',
    color: Colors.textMuted,
  },
  stockValueCritical: {
    fontSize: 13,
    fontFamily: 'Inter_600SemiBold',
    color: '#EF4444',
  },
  stockBar: {
    height: 4,
    backgroundColor: 'rgba(239, 68, 68, 0.15)',
    borderRadius: 2,
    overflow: 'hidden',
  },
  stockBarFill: {
    height: '100%',
    borderRadius: 2,
  },
});

const donutStyles = StyleSheet.create({
  container: {
    width: 100,
    height: 100,
    alignItems: 'center',
    justifyContent: 'center',
  },
  centerLabel: {
    position: 'absolute',
    alignItems: 'center',
  },
  centerValue: {
    fontSize: 14,
    fontFamily: 'Inter_700Bold',
    color: Colors.textPrimary,
  },
  centerUnit: {
    fontSize: 8,
    fontFamily: 'Inter_400Regular',
    color: Colors.textSecondary,
  },
});

const chartStyles = StyleSheet.create({
  lineChartContainer: {
    flexDirection: 'row',
    gap: 4,
  },
  yAxis: {
    justifyContent: 'space-between',
    paddingVertical: 2,
  },
  chartArea: {
    flex: 1,
  },
  xAxis: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 4,
  },
  axisLabel: {
    fontSize: 8,
    fontFamily: 'Inter_400Regular',
    color: Colors.textMuted,
  },
});
