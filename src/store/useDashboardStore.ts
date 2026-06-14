// src/store/useDashboardStore.ts
import { create } from 'zustand';

type ThemeMode = 'light' | 'dark';

interface DashboardState {
  theme: ThemeMode;
  timelineFilter: 'ALL' | 'PRACTICE' | 'VOCAB' | 'GRAMMAR';
  toggleTheme: () => void;
  setTheme: (theme: ThemeMode) => void;
  initializeTheme: () => void;
  setTimelineFilter: (filter: 'ALL' | 'PRACTICE' | 'VOCAB' | 'GRAMMAR') => void;
}

export const useDashboardStore = create<DashboardState>((set, get) => ({
  theme: 'light',
  timelineFilter: 'ALL',

  toggleTheme: () => {
    const nextTheme = get().theme === 'light' ? 'dark' : 'light';
    get().setTheme(nextTheme);
  },

  setTheme: (theme: ThemeMode) => {
    set({ theme });
    localStorage.setItem('ielts_theme', theme);
    if (theme === 'dark') {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  },

  initializeTheme: () => {
    const savedTheme = localStorage.getItem('ielts_theme') as ThemeMode | null;
    if (savedTheme) {
      get().setTheme(savedTheme);
    } else {
      // Default to light for Cambridge branding, but can match system
      get().setTheme('light');
    }
  },

  setTimelineFilter: (timelineFilter) => set({ timelineFilter })
}));
