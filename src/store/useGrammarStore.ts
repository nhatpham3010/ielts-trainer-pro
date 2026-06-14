// src/store/useGrammarStore.ts
import { create } from 'zustand';
import { GrammarItem, GrammarProgress, GrammarPracticeLog } from '../types';
import { GrammarService } from '../services/grammarService';

interface GrammarState {
  topics: GrammarItem[];
  progress: GrammarProgress[];
  practiceLogs: GrammarPracticeLog[];
  loading: boolean;
  error: string | null;

  // Search & Filters
  searchQuery: string;
  selectedDifficulty: 'ALL' | 'BEGINNER' | 'INTERMEDIATE' | 'ADVANCED';
  activeTab: 'library' | 'practice' | 'progress';

  // Actions
  setSearchQuery: (query: string) => void;
  setSelectedDifficulty: (difficulty: 'ALL' | 'BEGINNER' | 'INTERMEDIATE' | 'ADVANCED') => void;
  setActiveTab: (tab: 'library' | 'practice' | 'progress') => void;

  fetchGrammarData: (userId: string) => Promise<void>;
  viewTopic: (userId: string, topicId: string) => Promise<void>;
  addPracticeLog: (userId: string, topicId: string, score: number, total: number) => Promise<void>;
}

export const useGrammarStore = create<GrammarState>((set, get) => ({
  topics: [],
  progress: [],
  practiceLogs: [],
  loading: false,
  error: null,

  searchQuery: '',
  selectedDifficulty: 'ALL',
  activeTab: 'library',

  setSearchQuery: (searchQuery) => set({ searchQuery }),
  setSelectedDifficulty: (selectedDifficulty) => set({ selectedDifficulty }),
  setActiveTab: (activeTab) => set({ activeTab }),

  fetchGrammarData: async (userId: string) => {
    set({ loading: true, error: null });
    try {
      const list = await GrammarService.getGrammarList();
      const userProgress = await GrammarService.getUserProgress(userId);
      const userLogs = await GrammarService.getUserPracticeLogs(userId);

      set({
        topics: list || [],
        progress: userProgress || [],
        practiceLogs: userLogs || [],
        loading: false
      });
    } catch (err: any) {
      console.error('[useGrammarStore] Error fetching grammar data:', err);
      set({
        error: err.message || 'Failed to fetch grammar data',
        loading: false
      });
    }
  },

  viewTopic: async (userId: string, topicId: string) => {
    try {
      await GrammarService.markAsViewed(userId, topicId);
      const userProgress = await GrammarService.getUserProgress(userId);
      set({ progress: userProgress });
    } catch (err) {
      console.error('[useGrammarStore] Error viewing grammar topic:', err);
    }
  },

  addPracticeLog: async (userId: string, topicId: string, score: number, total: number) => {
    try {
      await GrammarService.logPracticeSession(userId, topicId, score, total);
      const userLogs = await GrammarService.getUserPracticeLogs(userId);
      set({ practiceLogs: userLogs });
    } catch (err) {
      console.error('[useGrammarStore] Error logging grammar practice session:', err);
    }
  }
}));
