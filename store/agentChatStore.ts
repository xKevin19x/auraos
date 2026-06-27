import { create } from 'zustand';
import { generateText } from '@fastshot/ai';
import type { AgentMessage, Agent } from './types';

interface AgentConversation {
  agentId: string;
  messages: AgentMessage[];
}

interface AgentChatState {
  conversations: Record<string, AgentConversation>;
  isTyping: boolean;
  currentAgentId: string | null;
  error: string | null;

  setCurrentAgent: (agentId: string) => void;
  sendMessage: (content: string, agent: Agent) => Promise<void>;
  getMessages: (agentId: string) => AgentMessage[];
  clearConversation: (agentId: string) => void;
  clearError: () => void;
}

function buildConversationHistory(messages: AgentMessage[]): string {
  return messages
    .slice(-10) // Keep last 10 messages for context
    .map((msg) => `${msg.role === 'user' ? 'Utilisateur' : 'Assistant'}: ${msg.content}`)
    .join('\n');
}

export const useAgentChatStore = create<AgentChatState>()((set, get) => ({
  conversations: {},
  isTyping: false,
  currentAgentId: null,
  error: null,

  setCurrentAgent: (agentId: string) => {
    set({ currentAgentId: agentId, error: null });
  },

  sendMessage: async (content: string, agent: Agent) => {
    const state = get();
    if (state.isTyping) return;

    const userMessage: AgentMessage = {
      id: `msg-${Date.now()}-user`,
      agentId: agent.id,
      content,
      role: 'user',
      timestamp: new Date().toISOString(),
    };

    // Add user message to conversation
    set((s) => {
      const existing = s.conversations[agent.id] || { agentId: agent.id, messages: [] };
      return {
        conversations: {
          ...s.conversations,
          [agent.id]: {
            ...existing,
            messages: [...existing.messages, userMessage],
          },
        },
        isTyping: true,
        error: null,
      };
    });

    try {
      const currentConvo = get().conversations[agent.id];
      const history = buildConversationHistory(currentConvo?.messages ?? []);

      const fullPrompt = `${agent.systemPrompt}\n\nHistorique de la conversation:\n${history}\n\nUtilisateur: ${content}\n\nRéponds à l'utilisateur. Si la question est hors de ton domaine (${agent.domain}), indique poliment que cette question ne relève pas de ta spécialité et suggère quel agent contacter.`;

      const response = await generateText({ prompt: fullPrompt });

      if (!response) {
        throw new Error('Pas de réponse du serveur');
      }

      const responseText = typeof response === 'string' ? response : String(response);

      const aiMessage: AgentMessage = {
        id: `msg-${Date.now()}-ai`,
        agentId: agent.id,
        content: responseText,
        role: 'assistant',
        timestamp: new Date().toISOString(),
      };

      set((s) => {
        const existing = s.conversations[agent.id] || { agentId: agent.id, messages: [] };
        return {
          conversations: {
            ...s.conversations,
            [agent.id]: {
              ...existing,
              messages: [...existing.messages, aiMessage],
            },
          },
          isTyping: false,
        };
      });
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Une erreur est survenue';
      set({ isTyping: false, error: errorMessage });
    }
  },

  getMessages: (agentId: string) => {
    const state = get();
    return state.conversations[agentId]?.messages ?? [];
  },

  clearConversation: (agentId: string) => {
    set((s) => ({
      conversations: {
        ...s.conversations,
        [agentId]: { agentId, messages: [] },
      },
    }));
  },

  clearError: () => {
    set({ error: null });
  },
}));
