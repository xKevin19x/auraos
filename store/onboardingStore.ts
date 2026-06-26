import { create } from 'zustand';
import { generateText } from '@fastshot/ai';
import { supabase } from '@/lib/supabase';
import { useDashboardStore } from './dashboardStore';
import type { BusinessProfile } from './types';

export type { BusinessProfile } from './types';

export interface OnboardingMessage {
  id: string;
  content: string;
  role: 'user' | 'assistant';
  timestamp: string;
}

interface OnboardingState {
  messages: OnboardingMessage[];
  isTyping: boolean;
  questionCount: number;
  isComplete: boolean;
  businessProfile: BusinessProfile | null;
  error: string | null;
  conversationHistory: string;

  sendMessage: (content: string) => Promise<void>;
  startInterview: () => Promise<void>;
  confirmPlan: (userId: string) => Promise<void>;
  reset: () => void;
}

const SYSTEM_PROMPT = `Tu es AURA, l'assistant IA d'AURA OS. Tu interviewes un nouvel utilisateur pour comprendre son entreprise, son domaine d'activité, ses défis et ses objectifs. Pose des questions une par une, sois chaleureux et professionnel. Après 5-8 questions, résume ce que tu as compris et propose un plan d'aide personnalisé.

Règles importantes:
- Pose UNE SEULE question à la fois
- Sois concis et direct (max 2-3 phrases par message)
- Adapte tes questions en fonction des réponses précédentes
- Après avoir posé 5-8 questions, génère un résumé structuré avec le format suivant:

[PLAN_READY]
{
  "domain": "domaine identifié",
  "company_size": "taille identifiée",
  "challenges": ["défi 1", "défi 2", "défi 3"],
  "goals": ["objectif 1", "objectif 2", "objectif 3"],
  "recommended_agents": ["Agent Comptabilité", "Agent Marketing", etc.],
  "recommended_kpis": ["KPI 1", "KPI 2", "KPI 3"],
  "conversation_summary": "résumé de ce que tu as compris"
}
[/PLAN_READY]

Après le JSON, ajoute un message chaleureux présentant le plan personnalisé en langage naturel.`;

const INITIAL_MESSAGE = "Bienvenue sur AURA OS ! Je suis AURA, votre assistant intelligent. Je vais vous poser quelques questions pour personnaliser votre expérience et configurer les meilleurs outils pour votre entreprise.\n\nPour commencer, dans quel secteur d'activité exercez-vous ? (agriculture, commerce, technologie, services, industrie, etc.)";

export const useOnboardingStore = create<OnboardingState>()((set, get) => ({
  messages: [],
  isTyping: false,
  questionCount: 0,
  isComplete: false,
  businessProfile: null,
  error: null,
  conversationHistory: '',

  startInterview: async () => {
    const initialMsg: OnboardingMessage = {
      id: `msg-${Date.now()}`,
      content: INITIAL_MESSAGE,
      role: 'assistant',
      timestamp: new Date().toISOString(),
    };

    set({
      messages: [initialMsg],
      questionCount: 1,
      isComplete: false,
      businessProfile: null,
      error: null,
      conversationHistory: `Assistant: ${INITIAL_MESSAGE}\n`,
    });
  },

  sendMessage: async (content: string) => {
    const state = get();
    if (state.isTyping) return;

    const userMessage: OnboardingMessage = {
      id: `msg-${Date.now()}-user`,
      content,
      role: 'user',
      timestamp: new Date().toISOString(),
    };

    const updatedHistory = state.conversationHistory + `Utilisateur: ${content}\n`;

    set((s) => ({
      messages: [...s.messages, userMessage],
      isTyping: true,
      error: null,
      conversationHistory: updatedHistory,
    }));

    try {
      const questionNum = state.questionCount;
      const shouldFinish = questionNum >= 5;

      const promptSuffix = shouldFinish
        ? "\n\nTu as posé suffisamment de questions. Si tu as assez d'informations, génère maintenant le plan personnalisé avec le format [PLAN_READY]...[/PLAN_READY]. Sinon, pose une dernière question précise."
        : `\n\nC'est la question ${questionNum + 1}. Continue l'interview en posant la prochaine question.`;

      const fullPrompt = `${SYSTEM_PROMPT}\n\nHistorique de la conversation:\n${updatedHistory}${promptSuffix}`;

      const response = await generateText({ prompt: fullPrompt });

      if (!response) {
        throw new Error('Pas de réponse du serveur');
      }

      const responseText = typeof response === 'string' ? response : String(response);

      // Check if the response contains a plan
      const planMatch = responseText.match(/\[PLAN_READY\]([\s\S]*?)\[\/PLAN_READY\]/);

      let displayMessage = responseText;
      let businessProfile: BusinessProfile | null = null;

      if (planMatch) {
        try {
          const planJson = planMatch[1].trim();
          businessProfile = JSON.parse(planJson);
          // Remove the JSON block from display message
          displayMessage = responseText.replace(/\[PLAN_READY\][\s\S]*?\[\/PLAN_READY\]/, '').trim();
        } catch {
          // If JSON parsing fails, just show the message
          displayMessage = responseText.replace(/\[PLAN_READY\][\s\S]*?\[\/PLAN_READY\]/, '').trim();
        }
      }

      const aiMessage: OnboardingMessage = {
        id: `msg-${Date.now()}-ai`,
        content: displayMessage,
        role: 'assistant',
        timestamp: new Date().toISOString(),
      };

      set((s) => ({
        messages: [...s.messages, aiMessage],
        isTyping: false,
        questionCount: s.questionCount + 1,
        isComplete: businessProfile !== null,
        businessProfile: businessProfile ?? s.businessProfile,
        conversationHistory: updatedHistory + `Assistant: ${displayMessage}\n`,
      }));
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Une erreur est survenue';
      set({ isTyping: false, error: errorMessage });
    }
  },

  confirmPlan: async (userId: string) => {
    const state = get();
    if (!state.businessProfile) return;

    try {
      // Generate dashboard config from the business profile
      const dashboardConfig = await useDashboardStore.getState().generateAndSaveConfig(userId, state.businessProfile);

      // Save onboarding data and dashboard config together
      const { error } = await supabase
        .from('profiles')
        .update({
          onboarding_complete: true,
          business_profile: state.businessProfile,
          dashboard_config: dashboardConfig,
        })
        .eq('id', userId);

      if (error) {
        throw new Error(error.message);
      }
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Erreur lors de la sauvegarde';
      set({ error: errorMessage });
      throw err;
    }
  },

  reset: () => {
    set({
      messages: [],
      isTyping: false,
      questionCount: 0,
      isComplete: false,
      businessProfile: null,
      error: null,
      conversationHistory: '',
    });
  },
}));
