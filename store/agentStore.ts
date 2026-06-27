import { create } from 'zustand';
import type { Agent, BusinessProfile } from './types';
import { supabase } from '@/lib/supabase';
import { useAuthStore } from './authStore';

interface AgentState {
  agents: Agent[];
  isLoading: boolean;
  error: string | null;
  loadAgents: () => void;
  toggleAgent: (id: string) => void;
}

// Default agents when no business profile is available
const defaultAgents: Agent[] = [
  {
    id: '1',
    name: 'Agent Commercial',
    description: 'Gestion des leads et suivi client automatisé',
    status: 'active',
    icon: 'briefcase',
    category: 'Ventes',
    domain: 'commercial',
    color: '#06B6D4',
    systemPrompt: `Tu es l'Agent Commercial d'AURA OS. Tu es spécialisé UNIQUEMENT dans le domaine commercial et des ventes. Tu aides avec: la gestion des leads, le suivi client, les stratégies de vente, la prospection, les pipelines commerciaux, la négociation, et les prévisions de chiffre d'affaires. Si on te pose une question hors de ton domaine (finance, marketing, RH, support technique, etc.), tu dois poliment refuser et rediriger l'utilisateur vers l'agent approprié. Réponds toujours en français de manière professionnelle et concise.`,
    lastActive: '2026-06-24T10:30:00Z',
  },
  {
    id: '2',
    name: 'Agent Comptable',
    description: 'Facturation et rapprochements bancaires',
    status: 'active',
    icon: 'calculator',
    category: 'Finance',
    domain: 'finance',
    color: '#10B981',
    systemPrompt: `Tu es l'Agent Comptable d'AURA OS. Tu es spécialisé UNIQUEMENT dans le domaine financier et comptable. Tu aides avec: la facturation, les rapprochements bancaires, la trésorerie, les bilans financiers, la TVA, les déclarations fiscales, le budget prévisionnel, et les analyses financières. Si on te pose une question hors de ton domaine (ventes, marketing, RH, production, etc.), tu dois poliment refuser et rediriger l'utilisateur vers l'agent approprié. Réponds toujours en français de manière professionnelle et concise.`,
    lastActive: '2026-06-24T09:15:00Z',
  },
  {
    id: '3',
    name: 'Agent Marketing',
    description: 'Création de contenu et campagnes email',
    status: 'active',
    icon: 'megaphone',
    category: 'Marketing',
    domain: 'marketing',
    color: '#F59E0B',
    systemPrompt: `Tu es l'Agent Marketing d'AURA OS. Tu es spécialisé UNIQUEMENT dans le domaine du marketing et de la communication. Tu aides avec: les campagnes email, la création de contenu, le SEO, les réseaux sociaux, la stratégie de marque, l'analyse d'audience, et le marketing digital. Si on te pose une question hors de ton domaine (finance, ventes directes, RH, technique, etc.), tu dois poliment refuser et rediriger l'utilisateur vers l'agent approprié. Réponds toujours en français de manière professionnelle et concise.`,
    lastActive: '2026-06-23T18:00:00Z',
  },
  {
    id: '4',
    name: 'Agent RH',
    description: 'Gestion des plannings et onboarding',
    status: 'idle',
    icon: 'people',
    category: 'Ressources Humaines',
    domain: 'rh',
    color: '#8B5CF6',
    systemPrompt: `Tu es l'Agent RH (Ressources Humaines) d'AURA OS. Tu es spécialisé UNIQUEMENT dans le domaine des ressources humaines. Tu aides avec: la gestion des plannings, l'onboarding des collaborateurs, le recrutement, les entretiens annuels, la paie, la formation, le droit du travail, et le bien-être au travail. Si on te pose une question hors de ton domaine (finance, marketing, ventes, technique, etc.), tu dois poliment refuser et rediriger l'utilisateur vers l'agent approprié. Réponds toujours en français de manière professionnelle et concise.`,
    lastActive: '2026-06-23T14:20:00Z',
  },
  {
    id: '5',
    name: 'Agent Support',
    description: 'Réponses automatiques et tickets',
    status: 'active',
    icon: 'headset',
    category: 'Support',
    domain: 'support',
    color: '#EF4444',
    systemPrompt: `Tu es l'Agent Support d'AURA OS. Tu es spécialisé UNIQUEMENT dans le domaine du support client et technique. Tu aides avec: la gestion des tickets, les réponses aux clients, la résolution de problèmes techniques, la documentation d'aide, les FAQ, et l'amélioration de la satisfaction client. Si on te pose une question hors de ton domaine (finance, marketing, RH, ventes, etc.), tu dois poliment refuser et rediriger l'utilisateur vers l'agent approprié. Réponds toujours en français de manière professionnelle et concise.`,
    lastActive: '2026-06-22T11:00:00Z',
  },
];

// Agent templates based on business domain
const agentTemplates: Record<string, Agent[]> = {
  agriculture: [
    {
      id: 'agri-1',
      name: 'Agent Production',
      description: 'Suivi des cultures, rendements et planification agricole',
      status: 'active',
      icon: 'leaf',
      category: 'Production',
      domain: 'production',
      color: '#10B981',
      systemPrompt: `Tu es l'Agent Production agricole d'AURA OS. Tu es spécialisé UNIQUEMENT dans la production agricole. Tu aides avec: le suivi des cultures, les rendements, la planification des semis et récoltes, la rotation des cultures, la gestion des parcelles, et l'optimisation de la production. Si on te pose une question hors de ton domaine, redirige poliment vers l'agent concerné. Réponds en français.`,
      lastActive: '2026-06-24T08:00:00Z',
    },
    {
      id: 'agri-2',
      name: 'Agent Météo',
      description: 'Prévisions météo et alertes climatiques',
      status: 'active',
      icon: 'cloud',
      category: 'Météorologie',
      domain: 'meteo',
      color: '#06B6D4',
      systemPrompt: `Tu es l'Agent Météo d'AURA OS. Tu es spécialisé UNIQUEMENT dans la météorologie et son impact sur l'activité agricole. Tu aides avec: les prévisions météo, les alertes gel/grêle/sécheresse, les périodes optimales de traitement, l'irrigation, et la planification en fonction du climat. Si on te pose une question hors de ton domaine, redirige poliment vers l'agent concerné. Réponds en français.`,
      lastActive: '2026-06-24T06:00:00Z',
    },
    {
      id: 'agri-3',
      name: 'Agent Finances',
      description: 'Comptabilité agricole et aides PAC',
      status: 'active',
      icon: 'calculator',
      category: 'Finance',
      domain: 'finance',
      color: '#F59E0B',
      systemPrompt: `Tu es l'Agent Finances agricole d'AURA OS. Tu es spécialisé UNIQUEMENT dans les finances et la comptabilité agricole. Tu aides avec: les aides PAC, la comptabilité agricole, le budget d'exploitation, les investissements matériel, les subventions, la trésorerie, et la rentabilité par parcelle. Si on te pose une question hors de ton domaine, redirige poliment vers l'agent concerné. Réponds en français.`,
      lastActive: '2026-06-23T16:00:00Z',
    },
    {
      id: 'agri-4',
      name: 'Agent Logistique',
      description: 'Gestion du matériel et de la chaîne logistique',
      status: 'idle',
      icon: 'car',
      category: 'Logistique',
      domain: 'logistique',
      color: '#8B5CF6',
      systemPrompt: `Tu es l'Agent Logistique d'AURA OS. Tu es spécialisé UNIQUEMENT dans la logistique agricole. Tu aides avec: la gestion du matériel agricole, la maintenance des engins, le stockage des récoltes, le transport, la chaîne d'approvisionnement en intrants, et la gestion des stocks. Si on te pose une question hors de ton domaine, redirige poliment vers l'agent concerné. Réponds en français.`,
      lastActive: '2026-06-23T12:00:00Z',
    },
  ],
  technologie: [
    {
      id: 'tech-1',
      name: 'Agent Dev',
      description: 'Gestion des projets et review de code',
      status: 'active',
      icon: 'code-slash',
      category: 'Développement',
      domain: 'dev',
      color: '#06B6D4',
      systemPrompt: `Tu es l'Agent Dev d'AURA OS. Tu es spécialisé UNIQUEMENT dans le développement logiciel. Tu aides avec: la gestion de projets tech, le code review, l'architecture logicielle, les bonnes pratiques de développement, les sprints, et la dette technique. Si on te pose une question hors de ton domaine, redirige poliment vers l'agent concerné. Réponds en français.`,
      lastActive: '2026-06-24T10:00:00Z',
    },
    {
      id: 'tech-2',
      name: 'Agent Support',
      description: 'Support technique et gestion des tickets',
      status: 'active',
      icon: 'headset',
      category: 'Support',
      domain: 'support',
      color: '#EF4444',
      systemPrompt: `Tu es l'Agent Support technique d'AURA OS. Tu es spécialisé UNIQUEMENT dans le support technique. Tu aides avec: la gestion des tickets, le diagnostic de bugs, les SLA, la satisfaction client technique, la documentation support, et l'escalade des incidents. Si on te pose une question hors de ton domaine, redirige poliment vers l'agent concerné. Réponds en français.`,
      lastActive: '2026-06-24T09:30:00Z',
    },
    {
      id: 'tech-3',
      name: 'Agent Marketing',
      description: 'Growth hacking et acquisition digitale',
      status: 'active',
      icon: 'megaphone',
      category: 'Marketing',
      domain: 'marketing',
      color: '#F59E0B',
      systemPrompt: `Tu es l'Agent Marketing tech d'AURA OS. Tu es spécialisé UNIQUEMENT dans le marketing digital et le growth. Tu aides avec: le growth hacking, l'acquisition digitale, le SEO/SEA, les campagnes d'acquisition, le content marketing, les métriques de croissance, et le product marketing. Si on te pose une question hors de ton domaine, redirige poliment vers l'agent concerné. Réponds en français.`,
      lastActive: '2026-06-23T17:00:00Z',
    },
    {
      id: 'tech-4',
      name: 'Agent Analytics',
      description: 'Données, métriques et tableaux de bord',
      status: 'idle',
      icon: 'analytics',
      category: 'Data',
      domain: 'analytics',
      color: '#8B5CF6',
      systemPrompt: `Tu es l'Agent Analytics d'AURA OS. Tu es spécialisé UNIQUEMENT dans l'analyse de données. Tu aides avec: les KPIs, les tableaux de bord, l'analyse de métriques produit, les cohortes utilisateurs, le data tracking, les rapports de performance, et les insights basés sur les données. Si on te pose une question hors de ton domaine, redirige poliment vers l'agent concerné. Réponds en français.`,
      lastActive: '2026-06-23T15:00:00Z',
    },
  ],
  commerce: [
    {
      id: 'com-1',
      name: 'Agent Ventes',
      description: 'Gestion des ventes et inventaire',
      status: 'active',
      icon: 'cart',
      category: 'Ventes',
      domain: 'ventes',
      color: '#06B6D4',
      systemPrompt: `Tu es l'Agent Ventes d'AURA OS. Tu es spécialisé UNIQUEMENT dans les ventes et le commerce. Tu aides avec: la gestion des ventes, l'inventaire, le point de vente, les promotions, la tarification, et l'analyse des ventes. Si on te pose une question hors de ton domaine, redirige poliment vers l'agent concerné. Réponds en français.`,
      lastActive: '2026-06-24T10:00:00Z',
    },
    {
      id: 'com-2',
      name: 'Agent Fournisseurs',
      description: 'Relations fournisseurs et approvisionnement',
      status: 'active',
      icon: 'cube',
      category: 'Approvisionnement',
      domain: 'approvisionnement',
      color: '#10B981',
      systemPrompt: `Tu es l'Agent Fournisseurs d'AURA OS. Tu es spécialisé UNIQUEMENT dans la gestion des fournisseurs. Tu aides avec: les commandes fournisseurs, les négociations, le suivi des livraisons, la qualité des produits, et la gestion du stock. Si on te pose une question hors de ton domaine, redirige poliment vers l'agent concerné. Réponds en français.`,
      lastActive: '2026-06-24T08:30:00Z',
    },
    {
      id: 'com-3',
      name: 'Agent Comptabilité',
      description: 'Facturation et gestion financière',
      status: 'active',
      icon: 'calculator',
      category: 'Finance',
      domain: 'finance',
      color: '#F59E0B',
      systemPrompt: `Tu es l'Agent Comptabilité d'AURA OS. Tu es spécialisé UNIQUEMENT dans la comptabilité commerciale. Tu aides avec: la facturation, les encaissements, la TVA, le bilan comptable, les marges, et la gestion de trésorerie. Si on te pose une question hors de ton domaine, redirige poliment vers l'agent concerné. Réponds en français.`,
      lastActive: '2026-06-23T18:00:00Z',
    },
    {
      id: 'com-4',
      name: 'Agent Clientèle',
      description: 'Fidélisation et relation client',
      status: 'idle',
      icon: 'heart',
      category: 'Relation Client',
      domain: 'client',
      color: '#EF4444',
      systemPrompt: `Tu es l'Agent Clientèle d'AURA OS. Tu es spécialisé UNIQUEMENT dans la relation client. Tu aides avec: la fidélisation, les programmes de fidélité, les avis clients, la satisfaction, le CRM, et la communication client. Si on te pose une question hors de ton domaine, redirige poliment vers l'agent concerné. Réponds en français.`,
      lastActive: '2026-06-23T14:00:00Z',
    },
  ],
};

function getAgentsForProfile(profile: BusinessProfile | null): Agent[] {
  if (!profile) return defaultAgents;

  const domain = profile.domain?.toLowerCase() ?? '';

  // Match domain to template
  if (domain.includes('agri') || domain.includes('ferme') || domain.includes('elevage')) {
    return agentTemplates.agriculture;
  }
  if (domain.includes('tech') || domain.includes('saas') || domain.includes('logiciel') || domain.includes('startup')) {
    return agentTemplates.technologie;
  }
  if (domain.includes('commerce') || domain.includes('boutique') || domain.includes('magasin') || domain.includes('retail')) {
    return agentTemplates.commerce;
  }

  // If recommended agents exist in profile, create custom agents from them
  if (profile.recommended_agents && profile.recommended_agents.length > 0) {
    const colors = ['#06B6D4', '#10B981', '#F59E0B', '#8B5CF6', '#EF4444'];
    const icons = ['briefcase', 'calculator', 'megaphone', 'people', 'headset'];
    return profile.recommended_agents.map((agentName, index) => ({
      id: `custom-${index + 1}`,
      name: agentName,
      description: `Agent spécialisé pour votre activité`,
      status: 'active' as const,
      icon: icons[index % icons.length],
      category: agentName.replace('Agent ', ''),
      domain: agentName.replace('Agent ', '').toLowerCase(),
      color: colors[index % colors.length],
      systemPrompt: `Tu es ${agentName} d'AURA OS. Tu es spécialisé UNIQUEMENT dans le domaine de ${agentName.replace('Agent ', '')}. Tu dois répondre uniquement aux questions liées à ce domaine. Si on te pose une question hors de ton domaine, tu dois poliment refuser et rediriger l'utilisateur vers l'agent concerné. Contexte de l'entreprise: ${profile.conversation_summary || profile.domain}. Réponds toujours en français de manière professionnelle et concise.`,
      lastActive: new Date().toISOString(),
    }));
  }

  return defaultAgents;
}

export const useAgentStore = create<AgentState>()((set) => ({
  agents: [],
  isLoading: false,
  error: null,

  loadAgents: async () => {
    set({ isLoading: true, error: null });

    try {
      // Try to fetch business profile from Supabase
      const session = useAuthStore.getState().session;
      let profile: BusinessProfile | null = null;

      if (session?.user?.id) {
        const { data } = await supabase
          .from('profiles')
          .select('business_profile')
          .eq('id', session.user.id)
          .single();

        if (data?.business_profile) {
          profile = data.business_profile as BusinessProfile;
        }
      }

      const agents = getAgentsForProfile(profile);
      set({ agents, isLoading: false });
    } catch {
      // Fallback to default agents on error
      set({ agents: defaultAgents, isLoading: false });
    }
  },

  toggleAgent: (id: string) => {
    set((state) => ({
      agents: state.agents.map((agent) =>
        agent.id === id
          ? { ...agent, status: agent.status === 'active' ? 'idle' : 'active' as const }
          : agent
      ),
    }));
  },
}));
