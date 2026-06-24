import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import AsyncStorage from '@react-native-async-storage/async-storage';
import type { User } from './types';

interface AuthState {
  isAuthenticated: boolean;
  user: User | null;
  token: string | null;
  isLoading: boolean;
  error: string | null;
  login: (email: string, password: string) => Promise<void>;
  signup: (name: string, email: string, password: string, company: string) => Promise<void>;
  logout: () => void;
  clearError: () => void;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      isAuthenticated: false,
      user: null,
      token: null,
      isLoading: false,
      error: null,

      login: async (email: string, _password: string) => {
        set({ isLoading: true, error: null });
        try {
          // Simulate API call
          await new Promise((resolve) => setTimeout(resolve, 1200));
          const user: User = {
            id: '1',
            name: email.split('@')[0],
            email,
            company: 'Ma PME',
          };
          set({ isAuthenticated: true, user, token: 'mock-token', isLoading: false });
        } catch (err) {
          set({ error: 'Erreur de connexion. Veuillez réessayer.', isLoading: false });
        }
      },

      signup: async (name: string, email: string, _password: string, company: string) => {
        set({ isLoading: true, error: null });
        try {
          await new Promise((resolve) => setTimeout(resolve, 1200));
          const user: User = { id: '1', name, email, company };
          set({ isAuthenticated: true, user, token: 'mock-token', isLoading: false });
        } catch (err) {
          set({ error: "Erreur lors de l'inscription. Veuillez réessayer.", isLoading: false });
        }
      },

      logout: () => {
        set({ isAuthenticated: false, user: null, token: null });
      },

      clearError: () => {
        set({ error: null });
      },
    }),
    {
      name: 'auth-storage',
      storage: createJSONStorage(() => AsyncStorage),
      partialize: (state) => ({
        isAuthenticated: state.isAuthenticated,
        user: state.user,
        token: state.token,
      }),
    }
  )
);
