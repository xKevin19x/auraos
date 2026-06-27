import { useCallback, useRef, useEffect, useMemo, useState } from 'react';
import {
  View,
  Text,
  FlatList,
  TextInput,
  Pressable,
  StyleSheet,
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useAgentChatStore } from '@/store/agentChatStore';
import { Colors, BorderRadius, Typography, Spacing } from '@/lib/theme';
import type { Agent, AgentMessage } from '@/store/types';

interface AgentChatScreenProps {
  agent: Agent;
  onBack: () => void;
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

function AgentMessageBubble({ message, agentColor }: { message: AgentMessage; agentColor: string }) {
  const isUser = message.role === 'user';

  return (
    <View style={[bubbleStyles.container, isUser ? bubbleStyles.userContainer : bubbleStyles.aiContainer]}>
      {!isUser && (
        <View style={[bubbleStyles.avatarWrapper, { backgroundColor: `${agentColor}20` }]}>
          <Ionicons name="sparkles" size={12} color={agentColor} />
        </View>
      )}
      <View style={[bubbleStyles.bubble, isUser ? bubbleStyles.userBubble : bubbleStyles.aiBubble]}>
        <Text selectable style={[bubbleStyles.text, isUser ? bubbleStyles.userText : bubbleStyles.aiText]}>
          {message.content}
        </Text>
        <Text style={[bubbleStyles.timestamp, isUser ? bubbleStyles.userTimestamp : bubbleStyles.aiTimestamp]}>
          {formatTime(message.timestamp)}
        </Text>
      </View>
    </View>
  );
}

function formatTime(isoString: string): string {
  try {
    const date = new Date(isoString);
    return date.toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' });
  } catch {
    return '';
  }
}

export function AgentChatScreen({ agent, onBack }: AgentChatScreenProps) {
  const insets = useSafeAreaInsets();
  const [inputText, setInputText] = useState('');
  const flatListRef = useRef<FlatList>(null);
  const { conversations, isTyping, error, sendMessage, clearConversation, clearError } = useAgentChatStore();

  const messages = useMemo(
    () => conversations[agent.id]?.messages ?? [],
    [conversations, agent.id]
  );

  useEffect(() => {
    if (messages.length > 0) {
      setTimeout(() => {
        flatListRef.current?.scrollToEnd({ animated: true });
      }, 100);
    }
  }, [messages.length]);

  const handleSend = useCallback(() => {
    const trimmed = inputText.trim();
    if (trimmed.length > 0 && !isTyping) {
      sendMessage(trimmed, agent);
      setInputText('');
    }
  }, [inputText, isTyping, sendMessage, agent]);

  const handleClear = useCallback(() => {
    clearConversation(agent.id);
  }, [clearConversation, agent.id]);

  const handleDismissError = useCallback(() => {
    clearError();
  }, [clearError]);

  const renderMessage = useCallback(({ item }: { item: AgentMessage }) => (
    <AgentMessageBubble message={item} agentColor={agent.color} />
  ), [agent.color]);

  const renderEmpty = useCallback(() => (
    <View style={styles.emptyContainer}>
      <View style={[styles.emptyIcon, { backgroundColor: `${agent.color}20` }]}>
        <Ionicons
          name={iconMap[agent.icon] ?? 'hardware-chip-outline'}
          size={36}
          color={agent.color}
        />
      </View>
      <Text style={styles.emptyTitle}>{agent.name}</Text>
      <Text style={styles.emptySubtitle}>
        Je suis votre assistant spécialisé en {agent.category.toLowerCase()}. Posez-moi vos questions dans ce domaine.
      </Text>
      <View style={styles.domainBadge}>
        <View style={[styles.domainDot, { backgroundColor: agent.color }]} />
        <Text style={[styles.domainText, { color: agent.color }]}>
          Domaine: {agent.category}
        </Text>
      </View>
    </View>
  ), [agent]);

  return (
    <KeyboardAvoidingView
      style={styles.flex}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      keyboardVerticalOffset={0}
    >
      <View style={[styles.container, { paddingTop: insets.top }]}>
        {/* Header */}
        <View style={[styles.header, { borderBottomColor: `${agent.color}30` }]}>
          <Pressable onPress={onBack} style={styles.backButton}>
            <Ionicons name="chevron-back" size={22} color={Colors.textPrimary} />
          </Pressable>
          <View style={[styles.headerIcon, { backgroundColor: `${agent.color}20` }]}>
            <Ionicons
              name={iconMap[agent.icon] ?? 'hardware-chip-outline'}
              size={18}
              color={agent.color}
            />
          </View>
          <View style={styles.headerText}>
            <Text style={styles.headerTitle} numberOfLines={1}>{agent.name}</Text>
            <Text style={[styles.headerDomain, { color: agent.color }]}>
              {isTyping ? 'En train de réfléchir...' : agent.category}
            </Text>
          </View>
          {messages.length > 0 && (
            <Pressable onPress={handleClear} style={styles.clearButton}>
              <Ionicons name="trash-outline" size={18} color={Colors.textSecondary} />
            </Pressable>
          )}
        </View>

        {/* Error banner */}
        {error && (
          <Pressable onPress={handleDismissError} style={styles.errorBanner}>
            <Ionicons name="alert-circle" size={16} color={Colors.error} />
            <Text style={styles.errorText}>{error}</Text>
            <Ionicons name="close" size={14} color={Colors.textSecondary} />
          </Pressable>
        )}

        {/* Messages */}
        <FlatList
          ref={flatListRef}
          data={messages}
          renderItem={renderMessage}
          keyExtractor={(item) => item.id}
          contentContainerStyle={[
            styles.messageList,
            messages.length === 0 && styles.emptyList,
          ]}
          ListEmptyComponent={renderEmpty}
          ListFooterComponent={
            isTyping ? (
              <View style={styles.typingIndicator}>
                <View style={[styles.typingAvatar, { backgroundColor: `${agent.color}20` }]}>
                  <Ionicons name="sparkles" size={10} color={agent.color} />
                </View>
                <ActivityIndicator size="small" color={agent.color} />
                <Text style={styles.typingText}>{agent.name} réfléchit...</Text>
              </View>
            ) : null
          }
        />

        {/* Input */}
        <View style={[styles.inputContainer, { paddingBottom: insets.bottom + Spacing.sm }]}>
          <View style={[styles.inputWrapper, { borderColor: isTyping ? Colors.border : `${agent.color}40` }]}>
            <TextInput
              style={styles.input}
              placeholder={`Demandez à ${agent.name}...`}
              placeholderTextColor={Colors.textMuted}
              value={inputText}
              onChangeText={setInputText}
              multiline
              maxLength={1000}
              editable={!isTyping}
              onSubmitEditing={handleSend}
              returnKeyType="send"
            />
            <Pressable
              onPress={handleSend}
              disabled={inputText.trim().length === 0 || isTyping}
              style={({ pressed }) => [
                styles.sendButton,
                inputText.trim().length > 0 && !isTyping && { backgroundColor: agent.color },
                pressed && { opacity: 0.7 },
              ]}
            >
              <Ionicons
                name="arrow-up"
                size={18}
                color={inputText.trim().length > 0 && !isTyping ? Colors.white : Colors.textMuted}
              />
            </Pressable>
          </View>
        </View>
      </View>
    </KeyboardAvoidingView>
  );
}

const bubbleStyles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    marginBottom: Spacing.md,
    gap: Spacing.sm,
  },
  userContainer: {
    justifyContent: 'flex-end',
  },
  aiContainer: {
    justifyContent: 'flex-start',
  },
  avatarWrapper: {
    width: 26,
    height: 26,
    borderRadius: 13,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 4,
  },
  bubble: {
    maxWidth: '78%',
    borderRadius: BorderRadius.xl,
    borderCurve: 'continuous',
    padding: Spacing.md,
    paddingHorizontal: Spacing.lg,
  },
  userBubble: {
    backgroundColor: Colors.primary,
    borderBottomRightRadius: BorderRadius.sm,
  },
  aiBubble: {
    backgroundColor: Colors.surface,
    borderWidth: 1,
    borderColor: Colors.border,
    borderBottomLeftRadius: BorderRadius.sm,
  },
  text: {
    ...Typography.body,
  },
  userText: {
    color: Colors.white,
  },
  aiText: {
    color: Colors.textPrimary,
  },
  timestamp: {
    ...Typography.small,
    marginTop: Spacing.xs,
  },
  userTimestamp: {
    color: 'rgba(255,255,255,0.6)',
    textAlign: 'right' as const,
  },
  aiTimestamp: {
    color: Colors.textMuted,
  },
});

const styles = StyleSheet.create({
  flex: {
    flex: 1,
  },
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.md,
    borderBottomWidth: 1,
  },
  backButton: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: Colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerIcon: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerText: {
    flex: 1,
    gap: 2,
  },
  headerTitle: {
    ...Typography.headline,
    color: Colors.textPrimary,
  },
  headerDomain: {
    ...Typography.small,
  },
  clearButton: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: Colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
  },
  errorBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    marginHorizontal: Spacing.lg,
    marginTop: Spacing.sm,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    backgroundColor: Colors.errorBg,
    borderRadius: BorderRadius.md,
    borderCurve: 'continuous',
  },
  errorText: {
    ...Typography.caption,
    color: Colors.error,
    flex: 1,
  },
  messageList: {
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.lg,
  },
  emptyList: {
    flex: 1,
    justifyContent: 'center',
  },
  emptyContainer: {
    alignItems: 'center',
    paddingHorizontal: Spacing['3xl'],
    gap: Spacing.md,
  },
  emptyIcon: {
    width: 72,
    height: 72,
    borderRadius: 36,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: Spacing.sm,
  },
  emptyTitle: {
    ...Typography.title2,
    color: Colors.textPrimary,
    textAlign: 'center',
  },
  emptySubtitle: {
    ...Typography.body,
    color: Colors.textSecondary,
    textAlign: 'center',
    lineHeight: 22,
  },
  domainBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    marginTop: Spacing.md,
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.sm,
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.full,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  domainDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  domainText: {
    ...Typography.captionMedium,
  },
  typingIndicator: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    paddingVertical: Spacing.sm,
  },
  typingAvatar: {
    width: 22,
    height: 22,
    borderRadius: 11,
    alignItems: 'center',
    justifyContent: 'center',
  },
  typingText: {
    ...Typography.caption,
    color: Colors.textSecondary,
  },
  inputContainer: {
    paddingHorizontal: Spacing.lg,
    paddingTop: Spacing.md,
    backgroundColor: Colors.background,
    borderTopWidth: 1,
    borderTopColor: Colors.border,
  },
  inputWrapper: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius['2xl'],
    borderCurve: 'continuous',
    borderWidth: 1,
    paddingLeft: Spacing.lg,
    paddingRight: Spacing.sm,
    paddingVertical: Spacing.sm,
    gap: Spacing.sm,
  },
  input: {
    flex: 1,
    fontSize: 15,
    fontFamily: 'Inter_400Regular',
    color: Colors.textPrimary,
    maxHeight: 100,
    paddingVertical: Spacing.xs,
  },
  sendButton: {
    width: 34,
    height: 34,
    borderRadius: 17,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: Colors.surfaceElevated,
  },
});
