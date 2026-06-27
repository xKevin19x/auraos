import { useCallback } from 'react';
import { View, Text, Pressable, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Badge } from '@/components/ui/badge';
import { Colors, BorderRadius, Typography, Spacing } from '@/lib/theme';
import type { Agent } from '@/store/types';

interface AgentCardProps {
  agent: Agent;
  onToggle: (id: string) => void;
  onChat: (agent: Agent) => void;
}

const iconMap: Record<string, keyof typeof Ionicons.glyphMap> = {
  briefcase: 'briefcase-outline',
  calculator: 'calculator-outline',
  megaphone: 'megaphone-outline',
  people: 'people-outline',
  headset: 'headset-outline',
  leaf: 'leaf-outline',
  cloud: 'cloud-outline',
  car: 'car-outline',
  'code-slash': 'code-slash-outline',
  analytics: 'analytics-outline',
  cart: 'cart-outline',
  cube: 'cube-outline',
  heart: 'heart-outline',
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

export function AgentCard({ agent, onToggle, onChat }: AgentCardProps) {
  const handleToggle = useCallback(() => {
    onToggle(agent.id);
  }, [agent.id, onToggle]);

  const handleChat = useCallback(() => {
    onChat(agent);
  }, [agent, onChat]);

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <View style={[styles.iconWrapper, { backgroundColor: `${agent.color}20` }]}>
          <Ionicons
            name={iconMap[agent.icon] ?? 'hardware-chip-outline'}
            size={22}
            color={agent.color}
          />
        </View>
        <Badge label={statusLabel[agent.status]} variant={statusVariant[agent.status]} />
      </View>
      <View style={styles.content}>
        <Text style={styles.name}>{agent.name}</Text>
        <Text style={styles.description} numberOfLines={2}>{agent.description}</Text>
        <Text style={styles.category}>{agent.category}</Text>
      </View>
      <View style={styles.actionsRow}>
        <Pressable
          onPress={handleChat}
          style={({ pressed }) => [
            styles.chatButton,
            { borderColor: agent.color, backgroundColor: `${agent.color}15` },
            pressed && { opacity: 0.7 },
          ]}
        >
          <Ionicons name="chatbubbles-outline" size={14} color={agent.color} />
          <Text style={[styles.chatButtonText, { color: agent.color }]}>Discuter</Text>
        </Pressable>
        <Pressable
          onPress={handleToggle}
          style={({ pressed }) => [
            styles.toggleButton,
            agent.status === 'active' ? styles.toggleActive : styles.toggleIdle,
            pressed && { opacity: 0.7 },
          ]}
        >
          <Ionicons
            name={agent.status === 'active' ? 'pause' : 'play'}
            size={12}
            color={agent.status === 'active' ? Colors.success : Colors.textSecondary}
          />
          <Text
            style={[
              styles.toggleText,
              { color: agent.status === 'active' ? Colors.success : Colors.textSecondary },
            ]}
          >
            {agent.status === 'active' ? 'Pause' : 'Activer'}
          </Text>
        </Pressable>
      </View>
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
  actionsRow: {
    flexDirection: 'row',
    gap: Spacing.sm,
    marginTop: Spacing.xs,
  },
  chatButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.sm,
    paddingVertical: Spacing.md,
    borderRadius: BorderRadius.md,
    borderCurve: 'continuous',
    borderWidth: 1,
  },
  chatButtonText: {
    ...Typography.captionMedium,
  },
  toggleButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.xs,
    paddingVertical: Spacing.sm,
    paddingHorizontal: Spacing.md,
    borderRadius: BorderRadius.md,
    borderCurve: 'continuous',
  },
  toggleActive: {
    backgroundColor: Colors.successBg,
  },
  toggleIdle: {
    backgroundColor: Colors.surfaceElevated,
    borderWidth: 1,
    borderColor: Colors.borderLight,
  },
  toggleText: {
    ...Typography.small,
    fontFamily: 'Inter_500Medium',
  },
});
