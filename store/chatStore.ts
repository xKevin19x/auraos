import { create } from 'zustand';
import type { Message } from './types';

interface ChatState {
  messages: Message[];
  isTyping: boolean;
  sendMessage: (content: string) => void;
  clearMessages: () => void;
}

export const useChatStore = create<ChatState>()((set, get) => ({
  messages: [],
  isTyping: false,

  sendMessage: (content: string) => {
    const userMessage: Message = {
      id: `msg-${Date.now()}`,
      content,
      role: 'user',
      timestamp: new Date().toISOString(),
    };

    set((state) => ({
      messages: [...state.messages, userMessage],
      isTyping: true,
    }));

    // Simulate AI response
    setTimeout(() => {
      const aiMessage: Message = {
        id: `msg-${Date.now()}-ai`,
        content: getAuraResponse(content),
        role: 'assistant',
        timestamp: new Date().toISOString(),
      };
      set((state) => ({
        messages: [...state.messages, aiMessage],
        isTyping: false,
      }));
    }, 1500);
  },

  clearMessages: () => set({ messages: [] }),
}));

function getAuraResponse(input: string): string {
  const lower = input.toLowerCase();
  if (lower.includes('bonjour') || lower.includes('salut') || lower.includes('hello')) {
    return "Bonjour ! Je suis AURA, votre assistant IA. Comment puis-je vous aider aujourd'hui avec la gestion de votre entreprise ?";
  }
  if (lower.includes('agent') || lower.includes('automatiser')) {
    return "Je peux vous aider à configurer des agents IA pour automatiser vos processus. Souhaitez-vous explorer les agents disponibles ou en créer un nouveau ?";
  }
  if (lower.includes('rapport') || lower.includes('performance')) {
    return "Vos rapports de performance sont accessibles dans l'onglet Rapports. Je peux également générer une analyse personnalisée si vous le souhaitez.";
  }
  return "Je comprends votre demande. En tant que cerveau numérique de votre PME, je suis là pour vous accompagner. Pouvez-vous me donner plus de détails ?";
}
