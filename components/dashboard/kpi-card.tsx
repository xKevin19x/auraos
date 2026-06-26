import { View, Text, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Colors, BorderRadius, Typography, Spacing } from '@/lib/theme';

interface KpiCardProps {
  label: string;
  value: string;
  change: number;
  icon: string;
}

export function KPICard({ label, value, change, icon }: KpiCardProps) {
  const isPositive = change >= 0;

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <View style={styles.iconWrapper}>
          <Ionicons name={icon as keyof typeof Ionicons.glyphMap} size={18} color={Colors.primaryLight} />
        </View>
        <View style={[styles.changeBadge, isPositive ? styles.positive : styles.negative]}>
          <Ionicons
            name={isPositive ? 'arrow-up' : 'arrow-down'}
            size={10}
            color={isPositive ? Colors.success : Colors.error}
          />
          <Text style={[styles.changeText, { color: isPositive ? Colors.success : Colors.error }]}>
            {Math.abs(change)}%
          </Text>
        </View>
      </View>
      <Text style={styles.value}>{value}</Text>
      <Text style={styles.label}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexBasis: '47%',
    flexGrow: 1,
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.xl,
    borderCurve: 'continuous',
    padding: Spacing.lg,
    borderWidth: 1,
    borderColor: Colors.border,
    gap: Spacing.sm,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  iconWrapper: {
    width: 32,
    height: 32,
    borderRadius: BorderRadius.md,
    backgroundColor: Colors.accentGlow,
    alignItems: 'center',
    justifyContent: 'center',
  },
  changeBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 2,
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: BorderRadius.full,
  },
  positive: {
    backgroundColor: Colors.successBg,
  },
  negative: {
    backgroundColor: Colors.errorBg,
  },
  changeText: {
    ...Typography.small,
    fontFamily: 'Inter_600SemiBold',
    fontVariant: ['tabular-nums'],
  },
  value: {
    ...Typography.title2,
    color: Colors.textPrimary,
    fontVariant: ['tabular-nums'],
    marginTop: Spacing.xs,
  },
  label: {
    ...Typography.caption,
    color: Colors.textSecondary,
  },
});
