export interface Preferences {
  theme: 'dark';
}

export interface BusinessProfile {
  domain: string;
  company_size: string;
  challenges: string[];
  goals: string[];
  recommended_agents: string[];
  recommended_kpis: string[];
  conversation_summary: string;
}

export interface User {
  id: string;
  name: string;
  email: string;
  company: string;
  avatarUrl?: string;
  subscriptionStatus?: string;
}

export interface Agent {
  id: string;
  name: string;
  description: string;
  status: 'active' | 'idle' | 'error';
  icon: string;
  category: string;
  domain: string;
  color: string;
  systemPrompt: string;
  lastActive?: string;
}

export interface AgentMessage {
  id: string;
  agentId: string;
  content: string;
  role: 'user' | 'assistant';
  timestamp: string;
}

export interface Message {
  id: string;
  content: string;
  role: 'user' | 'assistant';
  timestamp: string;
}

export interface KPI {
  id: string;
  label: string;
  value: string;
  change: number;
  icon: string;
}

export interface ActivityItem {
  id: string;
  title: string;
  description: string;
  timestamp: string;
  type: 'agent' | 'report' | 'alert' | 'task';
}
