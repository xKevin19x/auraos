import { View, Text, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Colors, BorderRadius, Typography, Spacing } from '@/lib/theme';

interface MetricCardProps {
  title: string;
  value: string;
  subtitle: string;
  icon: string;
  color?: string;
}

export function MetricCard({ title, value, subtitle, icon, color = Colors.primaryLight }: MetricCardProps) {
  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <View style={[styles.iconWrapper, { backgroundColor: `${color}20` }]}>
          <Ionicons
            name={icon as keyof typeof Ionicons.glyphMap}
            size={20}
            color={color}
          />
        </View>
        <Text style={styles.title}>{title}</Text>
      </View>
      <Text style={styles.value}>{value}</Text>
      <Text style={styles.subtitle}>{subtitle}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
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
    alignItems: 'center',
    gap: Spacing.md,
  },
  iconWrapper: {
    width: 36,
    height: 36,
    borderRadius: BorderRadius.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  title: {
    ...Typography.captionMedium,
    color: Colors.textSecondary,
  },
  value: {
    ...Typography.title,
    color: Colors.textPrimary,
    fontVariant: ['tabular-nums'],
  },
  subtitle: {
    ...Typography.caption,
    color: Colors.textMuted,
  },
});
