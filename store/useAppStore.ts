import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import AsyncStorage from '@react-native-async-storage/async-storage';

interface AppState {
  theme: 'dark';
  onboardingComplete: boolean;
  setOnboardingComplete: (value: boolean) => void;
}

export const useAppStore = create<AppState>()(
  persist(
    (set) => ({
      theme: 'dark' as const,
      onboardingComplete: false,
      setOnboardingComplete: (value: boolean) => set({ onboardingComplete: value }),
    }),
    {
      name: 'app-storage',
      storage: createJSONStorage(() => AsyncStorage),
      partialize: (state) => ({
        onboardingComplete: state.onboardingComplete,
      }),
    }
  )
);
