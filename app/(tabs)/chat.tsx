import { useCallback, useRef, useEffect } from 'react';
import {
  View,
  Text,
  FlatList,
  Pressable,
  StyleSheet,
  ActivityIndicator,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { MessageBubble } from '@/components/chat/message-bubble';
import { ChatInput } from '@/components/chat/chat-input';
import { useChatStore } from '@/store/chatStore';
import { Colors, Typography, Spacing } from '@/lib/theme';
import type { Message } from '@/store/types';

export default function ChatScreen() {
  const insets = useSafeAreaInsets();
  const { messages, isTyping, sendMessage, clearMessages } = useChatStore();
  const flatListRef = useRef<FlatList>(null);

  const handleSend = useCallback((content: string) => {
    sendMessage(content);
  }, [sendMessage]);

  const handleClear = useCallback(() => {
    clearMessages();
  }, [clearMessages]);

  useEffect(() => {
    if (messages.length > 0) {
      setTimeout(() => {
        flatListRef.current?.scrollToEnd({ animated: true });
      }, 100);
    }
  }, [messages.length]);

  const renderMessage = useCallback(({ item }: { item: Message }) => (
    <MessageBubble message={item} />
  ), []);

  const renderEmpty = useCallback(() => (
    <View style={styles.emptyContainer}>
      <View style={styles.emptyIcon}>
        <Ionicons name="sparkles" size={40} color={Colors.primaryLight} />
      </View>
      <Text style={styles.emptyTitle}>Bonjour, je suis AURA</Text>
      <Text style={styles.emptySubtitle}>
        Votre assistant IA personnel. Posez-moi une question sur votre activité, vos agents ou vos rapports.
      </Text>
      <View style={styles.suggestionsContainer}>
        {suggestions.map((suggestion, index) => (
          <View key={index} style={styles.suggestion}>
            <Ionicons name={suggestion.icon as keyof typeof Ionicons.glyphMap} size={14} color={Colors.primaryLight} />
            <Text style={styles.suggestionText}>{suggestion.text}</Text>
          </View>
        ))}
      </View>
    </View>
  ), []);

  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      {/* Header */}
      <View style={styles.header}>
        <View style={styles.headerIcon}>
          <Ionicons name="sparkles" size={18} color={Colors.primaryLight} />
        </View>
        <View style={styles.headerText}>
          <Text style={styles.headerTitle}>AURA Chat</Text>
          <Text style={styles.headerStatus}>
            {isTyping ? 'En train de réfléchir...' : 'En ligne'}
          </Text>
        </View>
        {messages.length > 0 && (
          <Pressable onPress={handleClear} style={styles.clearButton}>
            <Ionicons name="trash-outline" size={18} color={Colors.textSecondary} />
          </Pressable>
        )}
      </View>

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
              <View style={styles.typingDot} />
              <ActivityIndicator size="small" color={Colors.primaryLight} />
              <Text style={styles.typingText}>AURA réfléchit...</Text>
            </View>
          ) : null
        }
      />

      {/* Input */}
      <View style={{ paddingBottom: insets.bottom }}>
        <ChatInput onSend={handleSend} disabled={isTyping} />
      </View>
    </View>
  );
}

const suggestions = [
  { icon: 'bar-chart-outline', text: 'Résumé de performance' },
  { icon: 'people-outline', text: 'Statut des agents' },
  { icon: 'bulb-outline', text: 'Recommandations' },
];

const styles = StyleSheet.create({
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
    borderBottomColor: Colors.border,
  },
  headerIcon: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: Colors.accentGlow,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerText: {
    flex: 1,
    gap: 2,
  },
  clearButton: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: Colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerTitle: {
    ...Typography.headline,
    color: Colors.textPrimary,
  },
  headerStatus: {
    ...Typography.small,
    color: Colors.success,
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
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: Colors.accentGlow,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: Spacing.md,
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
  suggestionsContainer: {
    marginTop: Spacing.xl,
    gap: Spacing.sm,
    width: '100%',
  },
  suggestion: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
    backgroundColor: Colors.surface,
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: 12,
    borderCurve: 'continuous',
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.md,
  },
  suggestionText: {
    ...Typography.bodyMedium,
    color: Colors.textPrimary,
  },
  typingIndicator: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    paddingVertical: Spacing.sm,
  },
  typingDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: Colors.primaryLight,
  },
  typingText: {
    ...Typography.caption,
    color: Colors.textSecondary,
  },
});
