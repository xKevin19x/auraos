import { useEffect, useCallback, useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  ActivityIndicator,
  Pressable,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { AgentCard } from '@/components/agents/agent-card';
import { AgentChatScreen } from '@/components/agents/agent-chat-screen';
import { useAgentStore } from '@/store/agentStore';
import { Colors, Typography, Spacing, BorderRadius } from '@/lib/theme';
import type { Agent } from '@/store/types';

export default function AgentsScreen() {
  const insets = useSafeAreaInsets();
  const { agents, isLoading, error, loadAgents, toggleAgent } = useAgentStore();
  const [selectedAgent, setSelectedAgent] = useState<Agent | null>(null);

  useEffect(() => {
    loadAgents();
  }, [loadAgents]);

  const handleToggle = useCallback((id: string) => {
    toggleAgent(id);
  }, [toggleAgent]);

  const handleRetry = useCallback(() => {
    loadAgents();
  }, [loadAgents]);

  const handleOpenChat = useCallback((agent: Agent) => {
    setSelectedAgent(agent);
  }, []);

  const handleCloseChat = useCallback(() => {
    setSelectedAgent(null);
  }, []);

  const activeCount = agents.filter((a) => a.status === 'active').length;

  // Show agent chat screen when an agent is selected
  if (selectedAgent) {
    return <AgentChatScreen agent={selectedAgent} onBack={handleCloseChat} />;
  }

  if (isLoading && agents.length === 0) {
    return (
      <View style={[styles.centered, { paddingTop: insets.top }]}>
        <ActivityIndicator size="large" color={Colors.primary} />
        <Text style={styles.loadingText}>Chargement des agents...</Text>
      </View>
    );
  }

  if (error) {
    return (
      <View style={[styles.centered, { paddingTop: insets.top }]}>
        <Ionicons name="alert-circle-outline" size={48} color={Colors.error} />
        <Text style={styles.errorTitle}>Erreur de chargement</Text>
        <Text style={styles.errorDesc}>{error}</Text>
        <Pressable style={styles.retryButton} onPress={handleRetry}>
          <Text style={styles.retryText}>Réessayer</Text>
        </Pressable>
      </View>
    );
  }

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
        <Text style={styles.title}>Agents IA</Text>
        <Text style={styles.subtitle}>
          {activeCount} agent{activeCount !== 1 ? 's' : ''} actif{activeCount !== 1 ? 's' : ''}
        </Text>
      </View>

      {/* Stats bar */}
      <View style={styles.statsRow}>
        <View style={styles.statItem}>
          <View style={[styles.statDot, { backgroundColor: Colors.success }]} />
          <Text style={styles.statText}>
            {agents.filter((a) => a.status === 'active').length} Actifs
          </Text>
        </View>
        <View style={styles.statItem}>
          <View style={[styles.statDot, { backgroundColor: Colors.textMuted }]} />
          <Text style={styles.statText}>
            {agents.filter((a) => a.status === 'idle').length} Inactifs
          </Text>
        </View>
        <View style={styles.statItem}>
          <View style={[styles.statDot, { backgroundColor: Colors.error }]} />
          <Text style={styles.statText}>
            {agents.filter((a) => a.status === 'error').length} Erreur
          </Text>
        </View>
      </View>

      {/* Agent list */}
      <View style={styles.agentList}>
        {agents.map((agent) => (
          <AgentCard
            key={agent.id}
            agent={agent}
            onToggle={handleToggle}
            onChat={handleOpenChat}
          />
        ))}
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
    gap: Spacing.xl,
  },
  centered: {
    flex: 1,
    backgroundColor: Colors.background,
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.md,
  },
  loadingText: {
    ...Typography.body,
    color: Colors.textSecondary,
  },
  errorTitle: {
    ...Typography.headline,
    color: Colors.textPrimary,
  },
  errorDesc: {
    ...Typography.body,
    color: Colors.textSecondary,
    textAlign: 'center',
  },
  retryButton: {
    paddingHorizontal: Spacing.xl,
    paddingVertical: Spacing.md,
    backgroundColor: Colors.primary,
    borderRadius: BorderRadius.md,
    marginTop: Spacing.md,
  },
  retryText: {
    ...Typography.bodyMedium,
    color: Colors.white,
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
  statsRow: {
    flexDirection: 'row',
    gap: Spacing.xl,
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.lg,
    borderCurve: 'continuous',
    padding: Spacing.lg,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  statItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
  },
  statDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  statText: {
    ...Typography.captionMedium,
    color: Colors.textSecondary,
  },
  agentList: {
    gap: Spacing.md,
  },
});
