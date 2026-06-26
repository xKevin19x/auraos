import { create } from 'zustand';
import { supabase } from '@/lib/supabase';
import type { BusinessProfile } from './types';

// ─── Types ──────────────────────────────────────────────────────────────────

export interface DashboardKPI {
  id: string;
  label: string;
  value: string;
  unit: string;
  change: string;
  changeDirection: 'up' | 'down' | 'neutral';
  icon: string;
  color: string;
}

export interface QuickAction {
  id: string;
  label: string;
  icon: string;
  route: string;
  color: string;
}

export interface AuraInsight {
  id: string;
  title: string;
  message: string;
  type: 'recommendation' | 'alert' | 'tip';
  icon: string;
}

export interface ActiveAgent {
  id: string;
  name: string;
  status: 'active' | 'idle' | 'processing';
  icon: string;
  lastAction: string;
}

export interface DashboardConfig {
  kpis: DashboardKPI[];
  quickActions: QuickAction[];
  insights: AuraInsight[];
  activeAgents: ActiveAgent[];
  showWeather: boolean;
  industryLabel: string;
  industryIcon: string;
}

export interface UserProfile {
  id: string;
  name: string;
  email: string;
  company: string;
  avatarUrl?: string;
  businessProfile: BusinessProfile | null;
  dashboardConfig: DashboardConfig | null;
}

interface DashboardState {
  userProfile: UserProfile | null;
  dashboardConfig: DashboardConfig | null;
  isLoading: boolean;
  error: string | null;

  fetchDashboard: () => Promise<void>;
  generateAndSaveConfig: (userId: string, businessProfile: BusinessProfile) => Promise<DashboardConfig>;
  refresh: () => Promise<void>;
}

// ─── Domain-specific data generators ─────────────────────────────────────────

function getKPIsForDomain(domain: string, kpis: string[]): DashboardKPI[] {
  const domainLower = domain.toLowerCase();

  if (domainLower.includes('agri') || domainLower.includes('farm') || domainLower.includes('elevage')) {
    return [
      { id: 'kpi-1', label: 'Production du mois', value: '24,8', unit: 'Tonnes', change: '+12,4%', changeDirection: 'up', icon: 'leaf-outline', color: '#10B981' },
      { id: 'kpi-2', label: 'Surface cultivée', value: '520', unit: 'ha', change: '+2 parcelles', changeDirection: 'up', icon: 'map-outline', color: '#3B82F6' },
      { id: 'kpi-3', label: 'Rendement moyen', value: '4,2', unit: 'T/ha', change: '+7,1%', changeDirection: 'up', icon: 'trending-up-outline', color: '#A78BFA' },
      { id: 'kpi-4', label: "Chiffre d'affaires", value: '12,4M', unit: 'FCFA', change: '+18,6%', changeDirection: 'up', icon: 'cash-outline', color: '#F59E0B' },
    ];
  }

  if (domainLower.includes('commerce') || domainLower.includes('retail') || domainLower.includes('vente') || domainLower.includes('boutique')) {
    return [
      { id: 'kpi-1', label: 'Ventes du jour', value: '847k', unit: 'FCFA', change: '+23%', changeDirection: 'up', icon: 'cart-outline', color: '#10B981' },
      { id: 'kpi-2', label: 'Panier moyen', value: '35,2k', unit: 'FCFA', change: '+5,8%', changeDirection: 'up', icon: 'basket-outline', color: '#3B82F6' },
      { id: 'kpi-3', label: 'Clients du jour', value: '24', unit: 'clients', change: '+4', changeDirection: 'up', icon: 'people-outline', color: '#A78BFA' },
      { id: 'kpi-4', label: 'Stock en alerte', value: '7', unit: 'produits', change: '-3', changeDirection: 'down', icon: 'alert-circle-outline', color: '#EF4444' },
    ];
  }

  if (domainLower.includes('tech') || domainLower.includes('saas') || domainLower.includes('logiciel') || domainLower.includes('développement') || domainLower.includes('informatique')) {
    return [
      { id: 'kpi-1', label: 'MRR', value: '4,2M', unit: 'FCFA', change: '+15%', changeDirection: 'up', icon: 'trending-up-outline', color: '#10B981' },
      { id: 'kpi-2', label: 'Utilisateurs actifs', value: '1,24k', unit: 'users', change: '+8,3%', changeDirection: 'up', icon: 'people-outline', color: '#3B82F6' },
      { id: 'kpi-3', label: 'Taux de churn', value: '2,1', unit: '%', change: '-0,4%', changeDirection: 'up', icon: 'exit-outline', color: '#A78BFA' },
      { id: 'kpi-4', label: 'Tickets support', value: '18', unit: 'ouverts', change: '-5', changeDirection: 'up', icon: 'chatbubbles-outline', color: '#F59E0B' },
    ];
  }

  if (domainLower.includes('service') || domainLower.includes('conseil') || domainLower.includes('consulting')) {
    return [
      { id: 'kpi-1', label: 'Projets en cours', value: '12', unit: 'projets', change: '+3', changeDirection: 'up', icon: 'briefcase-outline', color: '#3B82F6' },
      { id: 'kpi-2', label: 'Facturation mois', value: '8,7M', unit: 'FCFA', change: '+22%', changeDirection: 'up', icon: 'receipt-outline', color: '#10B981' },
      { id: 'kpi-3', label: 'Satisfaction client', value: '4,7', unit: '/5', change: '+0,2', changeDirection: 'up', icon: 'star-outline', color: '#F59E0B' },
      { id: 'kpi-4', label: 'Heures facturées', value: '342', unit: 'heures', change: '+12%', changeDirection: 'up', icon: 'time-outline', color: '#A78BFA' },
    ];
  }

  if (domainLower.includes('santé') || domainLower.includes('médical') || domainLower.includes('pharma') || domainLower.includes('clinique')) {
    return [
      { id: 'kpi-1', label: 'Patients du jour', value: '47', unit: 'patients', change: '+8', changeDirection: 'up', icon: 'medkit-outline', color: '#10B981' },
      { id: 'kpi-2', label: 'RDV programmés', value: '23', unit: 'demain', change: '+5', changeDirection: 'up', icon: 'calendar-outline', color: '#3B82F6' },
      { id: 'kpi-3', label: "Chiffre d'affaires", value: '3,2M', unit: 'FCFA', change: '+14%', changeDirection: 'up', icon: 'cash-outline', color: '#F59E0B' },
      { id: 'kpi-4', label: 'Stock médicaments', value: '89', unit: '% couvert', change: '-3%', changeDirection: 'down', icon: 'flask-outline', color: '#EF4444' },
    ];
  }

  if (domainLower.includes('industrie') || domainLower.includes('manufactur') || domainLower.includes('production') || domainLower.includes('usine')) {
    return [
      { id: 'kpi-1', label: 'Production jour', value: '1,2k', unit: 'unités', change: '+15%', changeDirection: 'up', icon: 'construct-outline', color: '#10B981' },
      { id: 'kpi-2', label: 'Taux défauts', value: '0,8', unit: '%', change: '-0,3%', changeDirection: 'up', icon: 'shield-checkmark-outline', color: '#3B82F6' },
      { id: 'kpi-3', label: 'Commandes', value: '34', unit: 'en cours', change: '+7', changeDirection: 'up', icon: 'cube-outline', color: '#F59E0B' },
      { id: 'kpi-4', label: 'Utilisation machines', value: '87', unit: '%', change: '+5%', changeDirection: 'up', icon: 'cog-outline', color: '#A78BFA' },
    ];
  }

  // Default: use the KPIs from the onboarding if available
  const defaultKpis: DashboardKPI[] = kpis.slice(0, 4).map((kpi, i) => ({
    id: `kpi-${i + 1}`,
    label: kpi,
    value: '--',
    unit: '',
    change: 'Nouveau',
    changeDirection: 'neutral' as const,
    icon: ['analytics-outline', 'trending-up-outline', 'people-outline', 'cash-outline'][i] ?? 'analytics-outline',
    color: ['#10B981', '#3B82F6', '#A78BFA', '#F59E0B'][i] ?? '#10B981',
  }));

  return defaultKpis.length > 0 ? defaultKpis : [
    { id: 'kpi-1', label: "Chiffre d'affaires", value: '--', unit: '', change: 'Nouveau', changeDirection: 'neutral', icon: 'cash-outline', color: '#10B981' },
    { id: 'kpi-2', label: 'Clients actifs', value: '--', unit: '', change: 'Nouveau', changeDirection: 'neutral', icon: 'people-outline', color: '#3B82F6' },
    { id: 'kpi-3', label: 'Tâches en cours', value: '--', unit: '', change: 'Nouveau', changeDirection: 'neutral', icon: 'briefcase-outline', color: '#A78BFA' },
    { id: 'kpi-4', label: 'Performance', value: '--', unit: '', change: 'Nouveau', changeDirection: 'neutral', icon: 'trending-up-outline', color: '#F59E0B' },
  ];
}

function getQuickActionsForDomain(domain: string, challenges: string[]): QuickAction[] {
  const domainLower = domain.toLowerCase();
  const challengeStr = challenges.join(' ').toLowerCase();

  const actions: QuickAction[] = [];

  // Challenge-based actions
  if (challengeStr.includes('stock') || challengeStr.includes('inventaire') || challengeStr.includes('approvisionnement')) {
    actions.push({ id: 'qa-stock', label: 'Gérer le stock', icon: 'cube-outline', route: '/(tabs)/agents', color: '#F59E0B' });
  }
  if (challengeStr.includes('compta') || challengeStr.includes('factur') || challengeStr.includes('financ')) {
    actions.push({ id: 'qa-finance', label: 'Comptabilité', icon: 'calculator-outline', route: '/(tabs)/reports', color: '#10B981' });
  }
  if (challengeStr.includes('client') || challengeStr.includes('relation') || challengeStr.includes('crm')) {
    actions.push({ id: 'qa-crm', label: 'Gestion clients', icon: 'people-outline', route: '/(tabs)/agents', color: '#3B82F6' });
  }
  if (challengeStr.includes('market') || challengeStr.includes('vente') || challengeStr.includes('commercial')) {
    actions.push({ id: 'qa-marketing', label: 'Marketing', icon: 'megaphone-outline', route: '/(tabs)/agents', color: '#EC4899' });
  }
  if (challengeStr.includes('rh') || challengeStr.includes('recrutement') || challengeStr.includes('employé') || challengeStr.includes('équipe')) {
    actions.push({ id: 'qa-hr', label: 'Ressources humaines', icon: 'person-add-outline', route: '/(tabs)/agents', color: '#8B5CF6' });
  }
  if (challengeStr.includes('product') || challengeStr.includes('efficac') || challengeStr.includes('temps')) {
    actions.push({ id: 'qa-productivity', label: 'Productivité', icon: 'rocket-outline', route: '/(tabs)/agents', color: '#06B6D4' });
  }

  // Domain-based fallback actions
  if (actions.length < 4) {
    if (domainLower.includes('agri')) {
      const agriActions: QuickAction[] = [
        { id: 'qa-parcelle', label: 'Parcelles', icon: 'map-outline', route: '/(tabs)/agents', color: '#10B981' },
        { id: 'qa-meteo', label: 'Prévisions météo', icon: 'cloud-outline', route: '/(tabs)/reports', color: '#3B82F6' },
        { id: 'qa-recolte', label: 'Planifier récolte', icon: 'calendar-outline', route: '/(tabs)/agents', color: '#F59E0B' },
        { id: 'qa-elevage', label: 'Élevage', icon: 'paw-outline', route: '/(tabs)/agents', color: '#EC4899' },
      ];
      for (const a of agriActions) {
        if (actions.length >= 4) break;
        if (!actions.some(x => x.id === a.id)) actions.push(a);
      }
    } else if (domainLower.includes('commerce') || domainLower.includes('retail')) {
      const retailActions: QuickAction[] = [
        { id: 'qa-pos', label: 'Point de vente', icon: 'card-outline', route: '/(tabs)/agents', color: '#10B981' },
        { id: 'qa-promo', label: 'Promotions', icon: 'pricetag-outline', route: '/(tabs)/agents', color: '#EC4899' },
        { id: 'qa-livraison', label: 'Livraisons', icon: 'bicycle-outline', route: '/(tabs)/reports', color: '#F59E0B' },
        { id: 'qa-fournisseur', label: 'Fournisseurs', icon: 'business-outline', route: '/(tabs)/agents', color: '#3B82F6' },
      ];
      for (const a of retailActions) {
        if (actions.length >= 4) break;
        if (!actions.some(x => x.id === a.id)) actions.push(a);
      }
    } else {
      const defaultActions: QuickAction[] = [
        { id: 'qa-rapport', label: 'Rapports', icon: 'bar-chart-outline', route: '/(tabs)/reports', color: '#10B981' },
        { id: 'qa-chat', label: 'Parler à AURA', icon: 'chatbubble-outline', route: '/(tabs)/chat', color: '#A78BFA' },
        { id: 'qa-agents', label: 'Mes agents', icon: 'hardware-chip-outline', route: '/(tabs)/agents', color: '#3B82F6' },
        { id: 'qa-settings', label: 'Paramètres', icon: 'settings-outline', route: '/(tabs)/profile', color: '#6B7280' },
      ];
      for (const a of defaultActions) {
        if (actions.length >= 4) break;
        if (!actions.some(x => x.id === a.id)) actions.push(a);
      }
    }
  }

  return actions.slice(0, 4);
}

function getInsightsForDomain(domain: string, challenges: string[], goals: string[]): AuraInsight[] {
  const domainLower = domain.toLowerCase();
  const insights: AuraInsight[] = [];

  // Generate insights based on challenges
  if (challenges.length > 0) {
    insights.push({
      id: 'insight-challenge',
      title: 'Optimisation identifiée',
      message: `Basé sur votre défi "${challenges[0]}", j'ai configuré un agent spécialisé pour vous accompagner. Consultez vos agents pour commencer.`,
      type: 'recommendation',
      icon: 'bulb-outline',
    });
  }

  // Domain-specific insights
  if (domainLower.includes('agri')) {
    insights.push({
      id: 'insight-domain',
      title: 'Alerte conditions',
      message: "Les conditions météorologiques de cette semaine sont favorables pour vos cultures. Pensez à planifier l'irrigation.",
      type: 'tip',
      icon: 'sunny-outline',
    });
  } else if (domainLower.includes('commerce')) {
    insights.push({
      id: 'insight-domain',
      title: 'Tendance ventes',
      message: 'Vos ventes montrent une tendance haussière. Considérez un réapprovisionnement anticipé de vos produits populaires.',
      type: 'tip',
      icon: 'trending-up-outline',
    });
  } else if (domainLower.includes('tech')) {
    insights.push({
      id: 'insight-domain',
      title: 'Performance produit',
      message: "Le taux d'engagement utilisateur est en hausse. C'est le moment idéal pour lancer une nouvelle fonctionnalité.",
      type: 'tip',
      icon: 'rocket-outline',
    });
  } else {
    insights.push({
      id: 'insight-domain',
      title: 'Performance globale',
      message: 'Votre activité se développe bien. AURA a identifié 3 axes d\'amélioration pour ce mois.',
      type: 'tip',
      icon: 'analytics-outline',
    });
  }

  // Goal-based insight
  if (goals.length > 0) {
    insights.push({
      id: 'insight-goal',
      title: 'Progression objectif',
      message: `Vous progressez vers "${goals[0]}". Continuez sur cette lancée, vous êtes sur la bonne voie.`,
      type: 'recommendation',
      icon: 'flag-outline',
    });
  }

  return insights;
}

function getAgentsForProfile(recommendedAgents: string[]): ActiveAgent[] {
  const agentIcons: Record<string, string> = {
    comptabilité: 'calculator-outline',
    finance: 'cash-outline',
    marketing: 'megaphone-outline',
    vente: 'cart-outline',
    commercial: 'storefront-outline',
    rh: 'people-outline',
    support: 'chatbubbles-outline',
    logistique: 'cube-outline',
    production: 'construct-outline',
    stock: 'archive-outline',
    client: 'person-outline',
    analyse: 'analytics-outline',
    agricole: 'leaf-outline',
    default: 'hardware-chip-outline',
  };

  return recommendedAgents.slice(0, 4).map((agentName, i) => {
    const nameLower = agentName.toLowerCase();
    let icon = agentIcons.default;
    for (const [key, value] of Object.entries(agentIcons)) {
      if (nameLower.includes(key)) {
        icon = value;
        break;
      }
    }

    return {
      id: `agent-${i}`,
      name: agentName,
      status: i === 0 ? 'active' : i === 1 ? 'processing' : 'idle',
      icon,
      lastAction: i === 0 ? 'Analyse en cours...' : i === 1 ? 'Traitement données...' : 'En attente',
    };
  });
}

function getIndustryMeta(domain: string): { label: string; icon: string; showWeather: boolean } {
  const domainLower = domain.toLowerCase();

  if (domainLower.includes('agri') || domainLower.includes('elevage') || domainLower.includes('farm')) {
    return { label: 'Agriculture & Élevage', icon: 'leaf-outline', showWeather: true };
  }
  if (domainLower.includes('commerce') || domainLower.includes('retail') || domainLower.includes('boutique')) {
    return { label: 'Commerce & Distribution', icon: 'storefront-outline', showWeather: false };
  }
  if (domainLower.includes('tech') || domainLower.includes('saas') || domainLower.includes('informatique') || domainLower.includes('logiciel')) {
    return { label: 'Technologie & SaaS', icon: 'code-outline', showWeather: false };
  }
  if (domainLower.includes('service') || domainLower.includes('conseil') || domainLower.includes('consulting')) {
    return { label: 'Services & Conseil', icon: 'briefcase-outline', showWeather: false };
  }
  if (domainLower.includes('santé') || domainLower.includes('médical') || domainLower.includes('clinique')) {
    return { label: 'Santé & Médical', icon: 'medkit-outline', showWeather: false };
  }
  if (domainLower.includes('industrie') || domainLower.includes('manufactur') || domainLower.includes('usine')) {
    return { label: 'Industrie & Production', icon: 'construct-outline', showWeather: false };
  }
  if (domainLower.includes('transport') || domainLower.includes('logistique') || domainLower.includes('livraison')) {
    return { label: 'Transport & Logistique', icon: 'car-outline', showWeather: true };
  }
  if (domainLower.includes('éducation') || domainLower.includes('formation')) {
    return { label: 'Éducation & Formation', icon: 'school-outline', showWeather: false };
  }

  return { label: domain, icon: 'business-outline', showWeather: false };
}

function buildDashboardConfig(businessProfile: BusinessProfile): DashboardConfig {
  const { domain, challenges, goals, recommended_agents, recommended_kpis } = businessProfile;
  const meta = getIndustryMeta(domain);

  return {
    kpis: getKPIsForDomain(domain, recommended_kpis),
    quickActions: getQuickActionsForDomain(domain, challenges),
    insights: getInsightsForDomain(domain, challenges, goals),
    activeAgents: getAgentsForProfile(recommended_agents),
    showWeather: meta.showWeather,
    industryLabel: meta.label,
    industryIcon: meta.icon,
  };
}

// ─── Store ───────────────────────────────────────────────────────────────────

export const useDashboardStore = create<DashboardState>()((set, get) => ({
  userProfile: null,
  dashboardConfig: null,
  isLoading: false,
  error: null,

  fetchDashboard: async () => {
    set({ isLoading: true, error: null });

    try {
      const { data: { session } } = await supabase.auth.getSession();
      if (!session?.user) {
        set({ isLoading: false, error: 'Non authentifié' });
        return;
      }

      const { data: profile, error } = await supabase
        .from('profiles')
        .select('id, name, email, company, avatar_url, business_profile, dashboard_config')
        .eq('id', session.user.id)
        .single();

      if (error) {
        throw new Error(error.message);
      }

      const userProfile: UserProfile = {
        id: profile.id,
        name: profile.name || session.user.user_metadata?.name || 'Utilisateur',
        email: profile.email || session.user.email || '',
        company: profile.company || session.user.user_metadata?.company || 'Mon entreprise',
        avatarUrl: profile.avatar_url ?? undefined,
        businessProfile: profile.business_profile as BusinessProfile | null,
        dashboardConfig: profile.dashboard_config as DashboardConfig | null,
      };

      let config = userProfile.dashboardConfig;

      // If we have a business profile but no dashboard config, generate it
      if (userProfile.businessProfile && !config) {
        config = await get().generateAndSaveConfig(userProfile.id, userProfile.businessProfile);
      }

      // If we still have no config (no business profile), use a generic one
      if (!config) {
        config = {
          kpis: getKPIsForDomain('generic', []),
          quickActions: getQuickActionsForDomain('generic', []),
          insights: [{
            id: 'insight-welcome',
            title: 'Bienvenue sur AURA OS',
            message: 'Complétez votre profil pour obtenir des recommandations personnalisées.',
            type: 'tip',
            icon: 'sparkles-outline',
          }],
          activeAgents: [],
          showWeather: false,
          industryLabel: 'Entreprise',
          industryIcon: 'business-outline',
        };
      }

      set({
        userProfile,
        dashboardConfig: config,
        isLoading: false,
      });
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Erreur lors du chargement';
      set({ isLoading: false, error: errorMessage });
    }
  },

  generateAndSaveConfig: async (userId: string, businessProfile: BusinessProfile): Promise<DashboardConfig> => {
    const config = buildDashboardConfig(businessProfile);

    try {
      await supabase
        .from('profiles')
        .update({ dashboard_config: config })
        .eq('id', userId);
    } catch {
      // Non-critical: config still works in-memory even if save fails
    }

    return config;
  },

  refresh: async () => {
    await get().fetchDashboard();
  },
}));
