import { useCallback } from 'react';
import { View, Text, Pressable, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Badge } from '@/components/ui/badge';
import { Colors, BorderRadius, Typography, Spacing } from '@/lib/theme';
import type { Agent } from '@/store/types';

interface AgentCardProps {
  agent: Agent;
  onToggle: (id: string) => void;
}

const iconMap: Record<string, keyof typeof Ionicons.glyphMap> = {
  briefcase: 'briefcase-outline',
  calculator: 'calculator-outline',
  megaphone: 'megaphone-outline',
  people: 'people-outline',
  headset: 'headset-outline',
};

const statusVariant = {
  active: 'success' as const,
  idle: 'neutral' as const,
  error: 'error' as const,
};

const statusLabel = {
  active: 'Actif',
  idle: 'Inactif',
  error: 'Erreur',
};

export function AgentCard({ agent, onToggle }: AgentCardProps) {
  const handleToggle = useCallback(() => {
    onToggle(agent.id);
  }, [agent.id, onToggle]);

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <View style={styles.iconWrapper}>
          <Ionicons
            name={iconMap[agent.icon] ?? 'hardware-chip-outline'}
            size={22}
            color={Colors.primaryLight}
          />
        </View>
        <Badge label={statusLabel[agent.status]} variant={statusVariant[agent.status]} />
      </View>
      <View style={styles.content}>
        <Text style={styles.name}>{agent.name}</Text>
        <Text style={styles.description} numberOfLines={2}>{agent.description}</Text>
        <Text style={styles.category}>{agent.category}</Text>
      </View>
      <Pressable
        onPress={handleToggle}
        style={({ pressed }) => [
          styles.actionButton,
          agent.status === 'active' ? styles.actionActive : styles.actionIdle,
          pressed && { opacity: 0.7 },
        ]}
      >
        <Ionicons
          name={agent.status === 'active' ? 'pause' : 'play'}
          size={14}
          color={agent.status === 'active' ? Colors.success : Colors.textPrimary}
        />
        <Text
          style={[
            styles.actionText,
            { color: agent.status === 'active' ? Colors.success : Colors.textPrimary },
          ]}
        >
          {agent.status === 'active' ? 'Pause' : 'Activer'}
        </Text>
      </Pressable>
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
    gap: Spacing.md,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  iconWrapper: {
    width: 40,
    height: 40,
    borderRadius: BorderRadius.md,
    backgroundColor: Colors.accentGlow,
    alignItems: 'center',
    justifyContent: 'center',
  },
  content: {
    gap: Spacing.xs,
  },
  name: {
    ...Typography.headline,
    color: Colors.textPrimary,
  },
  description: {
    ...Typography.caption,
    color: Colors.textSecondary,
  },
  category: {
    ...Typography.small,
    color: Colors.textMuted,
    marginTop: Spacing.xs,
  },
  actionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.sm,
    paddingVertical: Spacing.sm,
    borderRadius: BorderRadius.md,
    borderCurve: 'continuous',
  },
  actionActive: {
    backgroundColor: Colors.successBg,
  },
  actionIdle: {
    backgroundColor: Colors.surfaceElevated,
    borderWidth: 1,
    borderColor: Colors.borderLight,
  },
  actionText: {
    ...Typography.captionMedium,
  },
});
