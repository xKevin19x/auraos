import { View, Text, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Colors, BorderRadius, Typography, Spacing } from '@/lib/theme';

interface ActivityItemProps {
  title: string;
  description: string;
  timestamp: string;
  type: 'agent' | 'report' | 'alert' | 'task';
}

const typeConfig = {
  agent: { icon: 'hardware-chip-outline', color: Colors.primaryLight },
  report: { icon: 'bar-chart-outline', color: Colors.success },
  alert: { icon: 'warning-outline', color: Colors.warning },
  task: { icon: 'checkmark-circle-outline', color: Colors.accent },
} as const;

export function ActivityItemRow({ title, description, timestamp, type }: ActivityItemProps) {
  const config = typeConfig[type];

  return (
    <View style={styles.container}>
      <View style={[styles.iconWrapper, { backgroundColor: `${config.color}15` }]}>
        <Ionicons
          name={config.icon as keyof typeof Ionicons.glyphMap}
          size={18}
          color={config.color}
        />
      </View>
      <View style={styles.content}>
        <Text style={styles.title} numberOfLines={1}>{title}</Text>
        <Text style={styles.description} numberOfLines={1}>{description}</Text>
      </View>
      <Text style={styles.timestamp}>{formatTime(timestamp)}</Text>
    </View>
  );
}

function formatTime(isoString: string): string {
  try {
    const date = new Date(isoString);
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffMin = Math.floor(diffMs / 60000);
    if (diffMin < 60) return `${diffMin}min`;
    const diffH = Math.floor(diffMin / 60);
    if (diffH < 24) return `${diffH}h`;
    return `${Math.floor(diffH / 24)}j`;
  } catch {
    return '';
  }
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
    paddingVertical: Spacing.md,
  },
  iconWrapper: {
    width: 36,
    height: 36,
    borderRadius: BorderRadius.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  content: {
    flex: 1,
    gap: 2,
  },
  title: {
    ...Typography.bodyMedium,
    color: Colors.textPrimary,
  },
  description: {
    ...Typography.caption,
    color: Colors.textSecondary,
  },
  timestamp: {
    ...Typography.small,
    color: Colors.textMuted,
    fontVariant: ['tabular-nums'],
  },
});
