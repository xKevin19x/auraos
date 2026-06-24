import { create } from 'zustand';
import type { Agent } from './types';

interface AgentState {
  agents: Agent[];
  isLoading: boolean;
  error: string | null;
  loadAgents: () => void;
  toggleAgent: (id: string) => void;
}

const mockAgents: Agent[] = [
  {
    id: '1',
    name: 'Agent Commercial',
    description: 'Gestion des leads et suivi client automatisé',
    status: 'active',
    icon: 'briefcase',
    category: 'Ventes',
    lastActive: '2026-06-24T10:30:00Z',
  },
  {
    id: '2',
    name: 'Agent Comptable',
    description: 'Facturation et rapprochements bancaires',
    status: 'active',
    icon: 'calculator',
    category: 'Finance',
    lastActive: '2026-06-24T09:15:00Z',
  },
  {
    id: '3',
    name: 'Agent Marketing',
    description: 'Création de contenu et campagnes email',
    status: 'idle',
    icon: 'megaphone',
    category: 'Marketing',
    lastActive: '2026-06-23T18:00:00Z',
  },
  {
    id: '4',
    name: 'Agent RH',
    description: 'Gestion des plannings et onboarding',
    status: 'idle',
    icon: 'people',
    category: 'Ressources Humaines',
    lastActive: '2026-06-23T14:20:00Z',
  },
  {
    id: '5',
    name: 'Agent Support',
    description: 'Réponses automatiques et tickets',
    status: 'error',
    icon: 'headset',
    category: 'Support',
    lastActive: '2026-06-22T11:00:00Z',
  },
];

export const useAgentStore = create<AgentState>()((set) => ({
  agents: [],
  isLoading: false,
  error: null,

  loadAgents: () => {
    set({ isLoading: true, error: null });
    // Simulate API call
    setTimeout(() => {
      set({ agents: mockAgents, isLoading: false });
    }, 800);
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
