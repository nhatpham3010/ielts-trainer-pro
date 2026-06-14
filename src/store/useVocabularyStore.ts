// src/store/useVocabularyStore.ts
import { create } from 'zustand';
import { VocabItem, VocabProgress } from '../types';
import { VocabularyService } from '../services/vocabularyService';

const normalizeString = (val: any): string => {
  if (val === undefined || val === null) return '';
  if (val instanceof RegExp) return val.source;
  if (typeof val === 'object') {
    return val.message || JSON.stringify(val);
  }
  return String(val);
};

const normalizeNumber = (val: any, fallback = 1): number => {
  if (val === undefined || val === null) return fallback;
  if (val instanceof RegExp) return parseFloat(val.source) || fallback;
  if (typeof val === 'object') {
    const num = val.box !== undefined ? val.box : val.value !== undefined ? val.value : fallback;
    return typeof num === 'number' ? num : parseInt(num) || fallback;
  }
  const parsed = typeof val === 'number' ? val : parseFloat(val);
  return isNaN(parsed) ? fallback : parsed;
};

const normalizeStringArray = (val: any): string[] => {
  if (!val) return [];
  if (!Array.isArray(val)) {
    if (typeof val === 'string') return [val];
    if (val instanceof RegExp) return [val.source];
    return [];
  }
  return val.map(normalizeString).filter(Boolean);
};

const normalizeDate = (val: any): Date => {
  if (val instanceof Date && !isNaN(val.getTime())) return val;
  if (typeof val === 'string' || typeof val === 'number') {
    const d = new Date(val);
    if (!isNaN(d.getTime())) return d;
  }
  return new Date();
};

interface VocabularyState {
  vocabulary: VocabItem[];
  progress: VocabProgress[];
  favorites: string[]; // List of favorited wordIds
  loading: boolean;
  error: string | null;
  
  // Search & Filters
  searchQuery: string;
  selectedCategory: string; // 'ALL' or specific category
  selectedBand: number | null; // null for 'ALL'
  activeTab: 'library' | 'flashcards' | 'quiz' | 'progress';

  // Actions
  setSearchQuery: (query: string) => void;
  setSelectedCategory: (category: string) => void;
  setSelectedBand: (band: number | null) => void;
  setActiveTab: (tab: 'library' | 'flashcards' | 'quiz' | 'progress') => void;
  
  fetchVocabularyData: (userId: string) => Promise<void>;
  toggleFavorite: (userId: string, wordId: string) => Promise<void>;
  updateSRS: (userId: string, wordId: string, isCorrect: boolean) => Promise<void>;
  logQuizResults: (userId: string, score: number, total: number, accuracy: number) => Promise<void>;
}

export const useVocabularyStore = create<VocabularyState>((set, get) => ({
  vocabulary: [],
  progress: [],
  favorites: [],
  loading: false,
  error: null,
  
  searchQuery: '',
  selectedCategory: 'ALL',
  selectedBand: null,
  activeTab: 'library',

  setSearchQuery: (searchQuery) => set({ searchQuery }),
  setSelectedCategory: (selectedCategory) => set({ selectedCategory }),
  setSelectedBand: (selectedBand) => set({ selectedBand }),
  setActiveTab: (activeTab) => set({ activeTab }),

  fetchVocabularyData: async (userId: string) => {
    set({ loading: true, error: null });
    try {
      const list = await VocabularyService.getVocabularyList();
      const userProgress = await VocabularyService.getUserProgress(userId);
      const userFavs = await VocabularyService.getUserFavorites(userId);
      
      const favWordIds = (userFavs || []).map(f => normalizeString(f.wordId));
      
      const normalizedList = (list || []).map(item => ({
        id: normalizeString(item.id),
        word: normalizeString(item.word),
        definition: normalizeString(item.definition),
        partOfSpeech: normalizeString(item.partOfSpeech),
        exampleSentence: normalizeString(item.exampleSentence),
        ipa: normalizeString(item.ipa),
        bandDifficulty: normalizeNumber(item.bandDifficulty, 7.0),
        box: normalizeNumber(item.box, 1),
        nextReviewDate: normalizeDate(item.nextReviewDate),
        category: normalizeString(item.category || 'General'),
        collocations: normalizeStringArray(item.collocations),
        synonyms: normalizeStringArray(item.synonyms),
        antonyms: normalizeStringArray(item.antonyms),
        wordFamily: normalizeStringArray(item.wordFamily)
      }));

      const normalizedProgress = (userProgress || []).map(p => ({
        id: normalizeString(p.id),
        userId: normalizeString(p.userId),
        wordId: normalizeString(p.wordId),
        box: normalizeNumber(p.box, 1),
        status: normalizeString(p.status) as any,
        nextReviewDate: normalizeDate(p.nextReviewDate),
        reviewCount: normalizeNumber(p.reviewCount, 0)
      }));

      // Merge progress details into vocabulary list for local display
      const mergedList = normalizedList.map(item => {
        const itemProg = normalizedProgress.find(p => p.wordId === item.id);
        
        let boxVal: any = item.box;
        let reviewCountVal = 0;
        if (itemProg) {
          boxVal = itemProg.box;
          reviewCountVal = itemProg.reviewCount || 0;
        }
        
        const boxNum = typeof boxVal === 'number' ? boxVal : parseInt(boxVal as any) || 1;
        
        return {
          ...item,
          box: boxNum,
          reviewCount: reviewCountVal,
          isFavorite: favWordIds.includes(item.id)
        };
      });

      set({
        vocabulary: mergedList,
        progress: normalizedProgress,
        favorites: favWordIds,
        loading: false
      });
    } catch (err: any) {
      console.error('[useVocabularyStore] Error loading vocabulary data:', err);
      set({ error: normalizeString(err.message || 'Failed to load vocabulary data'), loading: false });
    }
  },

  toggleFavorite: async (userId: string, wordId: string) => {
    try {
      const isFav = await VocabularyService.toggleFavorite(userId, wordId);
      
      // Update local cache
      const updatedFavs = isFav 
        ? [...get().favorites, wordId] 
        : get().favorites.filter(id => id !== wordId);
        
      const updatedVocab = get().vocabulary.map(item => {
        if (item.id === wordId) {
          return { ...item, isFavorite: isFav };
        }
        return item;
      });

      set({
        favorites: updatedFavs,
        vocabulary: updatedVocab
      });
    } catch (err) {
      console.error('[useVocabularyStore] Error toggling favorite in store:', err);
    }
  },

  updateSRS: async (userId: string, wordId: string, isCorrect: boolean) => {
    try {
      const updatedProg = await VocabularyService.updateSRSProgress(userId, wordId, isCorrect);
      
      // Refresh user progress cache
      const nextProgress = get().progress.filter(p => p.wordId !== wordId);
      nextProgress.push(updatedProg);

      // Merge into vocabulary list
      const updatedVocab = get().vocabulary.map(item => {
        if (item.id === wordId) {
          let boxVal: any = updatedProg.box;
          if (typeof boxVal === 'object' && boxVal !== null) {
            boxVal = boxVal.box !== undefined ? boxVal.box : 1;
          }
          const boxNum = typeof boxVal === 'number' ? boxVal : parseInt(boxVal as any) || 1;
          
          return {
            ...item,
            box: boxNum,
            reviewCount: updatedProg.reviewCount || 0
          };
        }
        return item;
      });

      set({
        progress: nextProgress,
        vocabulary: updatedVocab
      });
    } catch (err) {
      console.error('[useVocabularyStore] Error updating SRS progress in store:', err);
    }
  },

  logQuizResults: async (userId: string, score: number, total: number, accuracy: number) => {
    try {
      await VocabularyService.logQuizCompletion(userId, score, total, accuracy);
      // Re-fetch progress after quiz completion to sync daily goals and logs
      const userProgress = await VocabularyService.getUserProgress(userId);
      set({ progress: userProgress });
    } catch (err) {
      console.error('[useVocabularyStore] Error logging quiz completion in store:', err);
    }
  }
}));
