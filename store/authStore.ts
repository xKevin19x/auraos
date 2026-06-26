import { create } from 'zustand';
import { supabase } from '@/lib/supabase';
import type { User } from './types';
import type { Session } from '@supabase/supabase-js';

interface AuthState {
  isAuthenticated: boolean;
  user: User | null;
  session: Session | null;
  isLoading: boolean;
  isInitialized: boolean;
  error: string | null;
  initialize: () => Promise<void>;
  login: (email: string, password: string) => Promise<void>;
  signup: (name: string, email: string, password: string, company: string) => Promise<void>;
  logout: () => Promise<void>;
  clearError: () => void;
}

/**
 * Fetches the user profile from Supabase and updates the store.
 * Private helper — not exposed on the store interface.
 */
async function fetchProfile(
  userId: string,
  set: (partial: Partial<AuthState>) => void,
  getSession: () => Session | null
): Promise<void> {
  try {
    const { data, error } = await supabase
      .from('profiles')
      .select('id, name, email, company, avatar_url, subscription_status')
      .eq('id', userId)
      .single();

    if (error) {
      // If profile doesn't exist yet (race condition), use session data
      const session = getSession();
      if (session?.user) {
        set({
          user: {
            id: session.user.id,
            name: session.user.user_metadata?.name ?? '',
            email: session.user.email ?? '',
            company: session.user.user_metadata?.company ?? '',
          },
        });
      }
      return;
    }

    set({
      user: {
        id: data.id,
        name: data.name,
        email: data.email,
        company: data.company,
        avatarUrl: data.avatar_url ?? undefined,
      },
    });
  } catch {
    // Silent fail — user data will be populated on next fetch
  }
}

export const useAuthStore = create<AuthState>()((set, get) => ({
  isAuthenticated: false,
  user: null,
  session: null,
  isLoading: false,
  isInitialized: false,
  error: null,

  initialize: async () => {
    try {
      set({ isLoading: true });
      const { data: { session }, error } = await supabase.auth.getSession();

      if (error) {
        set({ isAuthenticated: false, user: null, session: null, isLoading: false, isInitialized: true });
        return;
      }

      if (session?.user) {
        set({ session, isAuthenticated: true });
        await fetchProfile(session.user.id, set, () => get().session);
      }

      set({ isLoading: false, isInitialized: true });

      // Listen for auth state changes
      supabase.auth.onAuthStateChange(async (event, newSession) => {
        if (event === 'SIGNED_IN' && newSession?.user) {
          set({ session: newSession, isAuthenticated: true });
          await fetchProfile(newSession.user.id, set, () => get().session);
        } else if (event === 'SIGNED_OUT') {
          set({ isAuthenticated: false, user: null, session: null });
        } else if (event === 'TOKEN_REFRESHED' && newSession) {
          set({ session: newSession });
        }
      });
    } catch {
      set({ isAuthenticated: false, user: null, session: null, isLoading: false, isInitialized: true });
    }
  },

  login: async (email: string, password: string) => {
    set({ isLoading: true, error: null });
    try {
      const { data, error } = await supabase.auth.signInWithPassword({
        email: email.trim(),
        password,
      });

      if (error) {
        const message = mapAuthError(error.message);
        set({ error: message, isLoading: false });
        throw new Error(message);
      }

      if (data.session && data.user) {
        set({ session: data.session, isAuthenticated: true });
        await fetchProfile(data.user.id, set, () => get().session);
      }

      set({ isLoading: false });
    } catch (err) {
      if (err instanceof Error && !get().error) {
        set({ error: err.message, isLoading: false });
      } else {
        set({ isLoading: false });
      }
      throw err;
    }
  },

  signup: async (name: string, email: string, password: string, company: string) => {
    set({ isLoading: true, error: null });
    try {
      const { data, error } = await supabase.auth.signUp({
        email: email.trim(),
        password,
        options: {
          data: {
            name: name.trim(),
            company: company.trim(),
          },
        },
      });

      if (error) {
        const message = mapAuthError(error.message);
        set({ error: message, isLoading: false });
        throw new Error(message);
      }

      if (data.session && data.user) {
        set({ session: data.session, isAuthenticated: true });
        await fetchProfile(data.user.id, set, () => get().session);
      } else if (data.user && !data.session) {
        // Email confirmation required — still set user info locally
        set({
          user: {
            id: data.user.id,
            name: name.trim(),
            email: email.trim(),
            company: company.trim(),
          },
          isLoading: false,
        });
        // Session will be set once email is confirmed and user logs in
        return;
      }

      set({ isLoading: false });
    } catch (err) {
      if (err instanceof Error && !get().error) {
        set({ error: err.message, isLoading: false });
      } else {
        set({ isLoading: false });
      }
      throw err;
    }
  },

  logout: async () => {
    try {
      set({ isLoading: true });
      await supabase.auth.signOut();
      set({ isAuthenticated: false, user: null, session: null, isLoading: false });
    } catch {
      // Force local cleanup even if network call fails
      set({ isAuthenticated: false, user: null, session: null, isLoading: false });
    }
  },

  clearError: () => {
    set({ error: null });
  },
}));

/**
 * Maps Supabase auth error messages to French user-friendly messages.
 */
function mapAuthError(message: string): string {
  if (message.includes('Invalid login credentials')) {
    return 'Email ou mot de passe incorrect.';
  }
  if (message.includes('Email not confirmed')) {
    return 'Veuillez confirmer votre email avant de vous connecter.';
  }
  if (message.includes('User already registered')) {
    return 'Un compte existe déjà avec cet email.';
  }
  if (message.includes('Password should be at least')) {
    return 'Le mot de passe doit contenir au moins 6 caractères.';
  }
  if (message.includes('rate limit')) {
    return 'Trop de tentatives. Veuillez patienter quelques minutes.';
  }
  if (message.includes('network') || message.includes('fetch')) {
    return 'Erreur réseau. Vérifiez votre connexion internet.';
  }
  return 'Une erreur est survenue. Veuillez réessayer.';
}
