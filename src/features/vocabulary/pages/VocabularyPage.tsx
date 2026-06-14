// src/features/vocabulary/pages/VocabularyPage.tsx
import React, { useEffect, useState } from 'react';
import { useVocabularyStore } from '../../../store/useVocabularyStore';
import { useAuthStore } from '../../../store/useAuthStore';
import { useDashboardStore } from '../../../store/useDashboardStore';
import { db, seedMockData } from '../../../config/db';

// Components
import { ErrorBoundary } from '../components/ErrorBoundary';
import { VocabularySearch } from '../components/VocabularySearch';
import { FlashcardView } from '../components/FlashcardView';
import { QuizView } from '../components/QuizView';
import { ProgressTrack } from '../components/ProgressTrack';

import { 
  BookOpen, 
  Layers, 
  HelpCircle, 
  TrendingUp, 
  Star, 
  Volume2, 
  ChevronRight, 
  Sparkles,
  Search,
  Activity
} from 'lucide-react';
import { Card } from '../../../components/ui/Card';
import { Button } from '../../../components/ui/Button';

const safeText = (val: any): string => {
  if (val === undefined || val === null) return '';
  if (val instanceof RegExp) return val.source;
  if (typeof val === 'object') {
    return val.message || JSON.stringify(val);
  }
  return String(val);
};

export const VocabularyPage: React.FC = () => {
  const { user } = useAuthStore();
  const { initializeTheme } = useDashboardStore();
  const {
    vocabulary,
    favorites,
    progress,
    loading,
    error,
    searchQuery,
    selectedCategory,
    selectedBand,
    activeTab,
    fetchVocabularyData,
    toggleFavorite,
    setActiveTab
  } = useVocabularyStore();

  const [selectedWord, setSelectedWord] = useState<typeof vocabulary[0] | null>(null);
  const activeSelectedWord = selectedWord ? vocabulary.find(v => v.id === selectedWord.id) || selectedWord : null;
  const [showDiagnostics, setShowDiagnostics] = useState(false);
  const [isReseeding, setIsReseeding] = useState(false);

  // Load vocabulary lists and configurations on mount
  useEffect(() => {
    initializeTheme();
    if (user) {
      fetchVocabularyData(user.id);
    }
  }, [user, fetchVocabularyData, initializeTheme]);

  // Extract unique categories and bands for search panel dropdowns
  const categories = Array.from(
    new Set((vocabulary || []).map((v) => v?.category).filter(Boolean) as string[])
  ).sort();

  const bands = Array.from(
    new Set((vocabulary || []).map((v) => v?.bandDifficulty).filter(Boolean) as number[])
  ).sort((a, b) => a - b);

  // Apply search query, category, and band level filters
  const filteredVocabulary = (vocabulary || []).filter((item) => {
    if (!item || !item.word || !item.definition) return false;
    const matchesSearch =
      item.word.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.definition.toLowerCase().includes(searchQuery.toLowerCase());
    
    const matchesCategory =
      selectedCategory === 'ALL' || item.category === selectedCategory;
    
    const matchesBand =
      selectedBand === null || item.bandDifficulty === selectedBand;

    return matchesSearch && matchesCategory && matchesBand;
  });

  const handleSpeak = (wordText: string) => {
    if ('speechSynthesis' in window) {
      const utterance = new SpeechSynthesisUtterance(wordText);
      utterance.lang = 'en-GB'; // British Council style
      window.speechSynthesis.speak(utterance);
    } else {
      alert('Text-to-speech not supported in this browser.');
    }
  };

  const handleForceReseed = async () => {
    if (!user || isReseeding) return;
    try {
      setIsReseeding(true);
      console.log('[Developer Diagnostics] Force clearing and reseeding vocabulary database...');
      await db.vocabulary.clear();
      await seedMockData();
      await fetchVocabularyData(user.id);
      alert('Vocabulary database reseeded successfully with 50 items!');
    } catch (err) {
      console.error('[Developer Diagnostics] Error forcing reseed:', err);
      alert('Reseed failed. See console for logs.');
    } finally {
      setIsReseeding(false);
    }
  };

  const tabs = [
    { id: 'library', label: 'Vocab Library', icon: BookOpen },
    { id: 'flashcards', label: 'Flashcards (SRS)', icon: Layers },
    { id: 'quiz', label: 'Practice Quiz', icon: HelpCircle },
    { id: 'progress', label: 'SRS Progress', icon: TrendingUp }
  ] as const;

  if (!loading && !error && (!vocabulary || vocabulary.length === 0)) {
    return (
      <ErrorBoundary>
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-10 text-center text-slate-900 dark:text-white space-y-3 max-w-md mx-auto mt-6">
          <BookOpen className="h-8 w-8 text-primary mx-auto animate-pulse" />
          <h3 className="font-bold text-sm text-slate-900 dark:text-white">Lexical Archive Empty</h3>
          <p className="text-xs text-slate-900 dark:text-slate-200">There are no vocabulary items available in your learning database.</p>
          {user && (
            <div className="space-y-2 pt-2">
              <Button size="sm" onClick={() => fetchVocabularyData(user.id)} className="w-full">
                Initialize Archive
              </Button>
              <Button size="sm" variant="outline" onClick={handleForceReseed} disabled={isReseeding} className="w-full border-red-205 text-red-650 hover:bg-red-50 dark:border-red-900 dark:text-red-400">
                {isReseeding ? 'Reseeding...' : 'Force Reseed Database (50 Words)'}
              </Button>
            </div>
          )}
        </div>
      </ErrorBoundary>
    );
  }

  return (
    <ErrorBoundary>
      <div className="space-y-6 pb-12 animate-fade-in">
      {/* 1. Header Banner */}
      <div className="bg-gradient-to-r from-primary to-blue-600 rounded-2xl p-6 text-white shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1.5 text-white">
          <span className="bg-blue-50/30 text-blue-100 px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider border border-white/10">
            Lexical Resource
          </span>
          <h1 className="text-2xl font-extrabold tracking-tight font-sans text-white">IELTS Vocabulary Trainer</h1>
          <p className="text-xs text-blue-50/95 max-w-xl font-medium">
            Boost your IELTS Writing and Speaking band score. Master high-level academic words using Spaced Repetition (Leitner boxes).
          </p>
        </div>
        
        <div className="flex flex-wrap items-center gap-2">
          {/* Quick actions indicator */}
          <div className="bg-white/10 backdrop-blur-md rounded-xl p-3 border border-white/10 shrink-0 text-xs text-white">
            <div className="flex items-center space-x-2">
              <Star className="h-4 w-4 text-yellow-300 fill-yellow-300" />
              <span className="font-semibold text-white">Starred Words: {favorites.length}</span>
            </div>
          </div>

          {/* Dev Diagnostics Toggle Button */}
          <button
            onClick={() => setShowDiagnostics(!showDiagnostics)}
            className="bg-white/10 hover:bg-white/20 active:bg-white/30 backdrop-blur-md rounded-xl p-3 border border-white/10 shrink-0 text-xs font-bold flex items-center space-x-1.5 transition-colors cursor-pointer text-white"
            title="Toggle Developer Diagnostics Panel"
          >
            <Activity className="h-4 w-4 text-sky-200" />
            <span>Diagnostics</span>
          </button>
        </div>
      </div>

      {/* Collapsible Developer Diagnostics Panel */}
      {showDiagnostics && (
        <div className="bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-4 space-y-3 animate-fade-in text-slate-900 dark:text-white">
          <div className="flex items-center justify-between">
            <h3 className="text-xs font-bold text-slate-900 dark:text-white uppercase tracking-wider flex items-center space-x-1.5">
              <span className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />
              <span>Developer Diagnostics</span>
            </h3>
            <div className="flex items-center space-x-2">
              <Button
                size="sm"
                variant="outline"
                onClick={handleForceReseed}
                disabled={isReseeding}
                className="text-[10px] h-7 px-3 border-red-200 text-red-650 hover:bg-red-50 dark:border-red-900 dark:text-red-400 font-bold"
              >
                {isReseeding ? 'Reseeding...' : 'Force Clear & Reseed Database'}
              </Button>
              <span className="text-[10px] text-slate-900 dark:text-slate-200 font-medium">Status: Active</span>
            </div>
          </div>
          <div className="grid grid-cols-3 gap-4 text-center">
            <div className="bg-white dark:bg-slate-950 p-3 rounded-lg border border-slate-150 dark:border-slate-850">
              <span className="text-[9px] font-bold text-slate-900 dark:text-slate-200 uppercase block">Vocabulary Records</span>
              <span className="text-lg font-extrabold text-slate-900 dark:text-white mt-0.5 block">{vocabulary.length}</span>
            </div>
            <div className="bg-white dark:bg-slate-950 p-3 rounded-lg border border-slate-150 dark:border-slate-850">
              <span className="text-[9px] font-bold text-slate-900 dark:text-slate-200 uppercase block">Starred Favorites</span>
              <span className="text-lg font-extrabold text-slate-900 dark:text-white mt-0.5 block">{favorites.length}</span>
            </div>
            <div className="bg-white dark:bg-slate-950 p-3 rounded-lg border border-slate-150 dark:border-slate-850">
              <span className="text-[9px] font-bold text-slate-900 dark:text-slate-200 uppercase block">SRS Records</span>
              <span className="text-lg font-extrabold text-slate-900 dark:text-white mt-0.5 block">{progress.length}</span>
            </div>
          </div>
        </div>
      )}

      {/* 2. Navigation Tabs */}
      <div className="flex overflow-x-auto gap-2 border-b border-slate-200 dark:border-slate-800 pb-px scrollbar-none">
        {tabs.map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => {
                setActiveTab(tab.id);
                setSelectedWord(null);
              }}
              className={`flex items-center space-x-2 px-4 py-3 text-xs font-bold border-b-2 transition-all whitespace-nowrap leading-none ${
                isActive
                  ? 'border-primary text-primary dark:text-blue-400 dark:border-blue-500'
                  : 'border-transparent text-slate-900 hover:text-slate-950 dark:text-slate-100 dark:hover:text-white'
              }`}
            >
              <Icon className="h-4 w-4 shrink-0" />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* 3. Main View Renderer */}
      {loading ? (
        <div className="flex h-60 w-full items-center justify-center">
          <div className="flex flex-col items-center space-y-3">
            <div className="h-8 w-8 animate-spin rounded-full border-4 border-slate-200 border-t-primary" />
            <span className="text-xs font-semibold text-slate-900 dark:text-white">Loading lexical archive...</span>
          </div>
        </div>
      ) : error ? (
        <div className="p-6 text-center bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl max-w-md mx-auto space-y-4">
          <p className="text-xs text-red-605 dark:text-red-400 font-semibold">
            {typeof error === 'object' && error !== null ? (error as any).message || JSON.stringify(error) : error}
          </p>
          <Button size="sm" onClick={() => user && fetchVocabularyData(user.id)}>Retry Load</Button>
        </div>
      ) : (
        <div className="space-y-6">
          {/* TAB: LIBRARY VIEW */}
          {activeTab === 'library' && (
            <div className="space-y-6">
              {/* Search Filters */}
              <VocabularySearch categories={categories} bands={bands} />

              <div className="grid gap-6 md:grid-cols-3">
                {/* Words Grid Column */}
                <div className="md:col-span-2 space-y-3">
                  <div className="flex items-center justify-between text-xs font-bold text-slate-900 dark:text-white px-1">
                    <span>{filteredVocabulary.length} words found</span>
                    <span>Click any word to inspect usage</span>
                  </div>

                  {filteredVocabulary.length === 0 ? (
                    <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-10 text-center text-slate-900 dark:text-white space-y-2">
                      <Search className="h-8 w-8 text-primary mx-auto" />
                      <p className="text-xs">No vocabulary words match your selected filters.</p>
                    </div>
                  ) : (
                    <div className="grid gap-3 sm:grid-cols-2">
                      {filteredVocabulary.map((vocabItem) => {
                        const isFav = favorites.includes(vocabItem.id);
                        return (
                          <div
                            key={vocabItem.id}
                            onClick={() => setSelectedWord(vocabItem)}
                            className={`p-4 border rounded-xl bg-white dark:bg-slate-900 flex justify-between items-start cursor-pointer hover:shadow-sm transition-all duration-200 ${
                              selectedWord?.id === vocabItem.id
                                ? 'border-primary/50 ring-1 ring-primary/20 dark:border-blue-500/40 dark:ring-blue-900/20'
                                : 'border-slate-200/80 dark:border-slate-800/80 hover:border-slate-300/80 dark:hover:border-slate-700/80'
                            }`}
                          >
                            <div className="space-y-1.5 min-w-0 pr-2">
                              <div className="flex items-center space-x-1.5 flex-wrap gap-y-1">
                                <h3 className="font-extrabold text-sm text-slate-900 dark:text-white leading-none font-sans">
                                  {safeText(vocabItem.word)}
                                </h3>
                                <span className="bg-slate-200/80 dark:bg-slate-850 text-slate-900 dark:text-white px-1.5 py-0.5 rounded text-[8px] font-bold">
                                  Band {typeof vocabItem.bandDifficulty === 'number' ? vocabItem.bandDifficulty.toFixed(1) : parseFloat(safeText(vocabItem.bandDifficulty)).toFixed(1)}
                                </span>
                              </div>
                              <p className="text-[10px] text-slate-900 dark:text-slate-200 italic leading-none pr-1 truncate">
                                {safeText(vocabItem.ipa)} • ({safeText(vocabItem.partOfSpeech)})
                              </p>
                              <p className="text-xs text-slate-900 dark:text-white line-clamp-1 leading-relaxed font-medium">
                                {safeText(vocabItem.definition)}
                              </p>
                            </div>

                            <button
                              onClick={(e) => {
                                  e.stopPropagation();
                                  if (user) toggleFavorite(user.id, vocabItem.id);
                              }}
                              className="p-1 rounded-full hover:bg-slate-100 text-slate-900 dark:text-white dark:hover:bg-slate-800 transition-colors"
                            >
                              <Star
                                className={`h-4 w-4 ${
                                  isFav
                                    ? 'text-yellow-450 fill-yellow-450'
                                    : 'text-slate-900 dark:text-white hover:text-slate-950'
                                }`}
                                style={{ fill: isFav ? '#eab308' : 'none', stroke: isFav ? '#eab308' : 'currentColor' }}
                              />
                            </button>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>

                {/* Details Expander Side Column */}
                <div className="md:col-span-1">
                  {activeSelectedWord ? (
                    <Card className="p-5 border border-slate-200/90 dark:border-slate-800/80 bg-white dark:bg-slate-900 shadow-sm sticky top-6 space-y-4">
                      {/* Word & Audio */}
                      <div className="flex items-start justify-between border-b border-slate-100 dark:border-slate-800 pb-3">
                        <div className="space-y-1">
                          <h2 className="text-xl font-extrabold text-slate-900 dark:text-white font-sans leading-none">
                            {safeText(activeSelectedWord.word)}
                          </h2>
                          <div className="flex items-center space-x-1.5">
                            <span className="text-xs font-semibold text-slate-900 dark:text-slate-100">
                              {safeText(activeSelectedWord.ipa)}
                            </span>
                            <button
                              onClick={() => handleSpeak(activeSelectedWord.word)}
                              className="p-1 text-primary hover:text-primary-hover dark:text-blue-400 dark:hover:text-blue-300 rounded transition-colors"
                              title="Listen Pronunciation"
                            >
                              <Volume2 className="h-3.5 w-3.5" />
                            </button>
                            <button
                              onClick={() => user && toggleFavorite(user.id, activeSelectedWord.id)}
                              className="p-1 text-yellow-500 hover:text-yellow-600 rounded transition-colors"
                              title={favorites.includes(activeSelectedWord.id) ? "Remove from Favorites" : "Add to Favorites"}
                            >
                              <Star
                                className={`h-3.5 w-3.5 ${
                                  favorites.includes(activeSelectedWord.id)
                                    ? 'fill-yellow-500 text-yellow-500'
                                    : 'text-slate-900 dark:text-white'
                                }`}
                              />
                            </button>
                          </div>
                        </div>

                        <span className="bg-blue-50 border border-blue-100 text-primary dark:bg-blue-950/20 dark:text-blue-400 dark:border-blue-900/50 px-2.5 py-0.5 rounded-full text-[9px] font-bold uppercase tracking-wider shrink-0">
                          {safeText(activeSelectedWord.category || 'General')}
                        </span>
                      </div>

                      {/* Details Content */}
                      <div className="space-y-4 text-xs text-slate-900 dark:text-slate-100 leading-relaxed">
                        {/* Part of speech & Band */}
                        <div className="flex space-x-3 text-[10px] uppercase font-bold text-slate-900 dark:text-slate-100">
                          <span>POS: {safeText(activeSelectedWord.partOfSpeech)}</span>
                          <span>Band: {safeText(activeSelectedWord.bandDifficulty)}</span>
                          <span>Leitner Box: {safeText(typeof activeSelectedWord.box === 'object' && activeSelectedWord.box !== null ? (activeSelectedWord.box as any).box : (activeSelectedWord.box || 1))}</span>
                        </div>

                        {/* Meaning */}
                        <div className="space-y-1">
                          <span className="font-extrabold text-primary dark:text-blue-400 uppercase tracking-wide text-[9px]">Meaning</span>
                          <p className="font-medium text-slate-900 dark:text-white bg-slate-50 dark:bg-slate-950 p-2.5 border border-slate-100 dark:border-slate-900 rounded-lg">
                            {safeText(activeSelectedWord.definition)}
                          </p>
                        </div>

                        {/* Collocations */}
                        {activeSelectedWord.collocations && activeSelectedWord.collocations.length > 0 && (
                          <div className="space-y-1">
                            <span className="font-extrabold text-primary dark:text-blue-400 uppercase tracking-wide text-[9px]">Academic Collocations</span>
                            <div className="flex flex-wrap gap-1.5">
                              {Array.isArray(activeSelectedWord.collocations) && activeSelectedWord.collocations.map((colloc) => (
                                <span 
                                  key={safeText(colloc)} 
                                  className="bg-blue-50 border border-blue-100/50 text-slate-900 dark:bg-blue-950/20 dark:text-blue-300 dark:border-blue-900/30 px-2 py-0.5 rounded text-[10px] font-semibold"
                                >
                                  {safeText(colloc)}
                                </span>
                              ))}
                            </div>
                          </div>
                        )}

                        {/* Example sentence */}
                        {activeSelectedWord.exampleSentence && (
                          <div className="space-y-1">
                            <span className="font-extrabold text-primary dark:text-blue-400 uppercase tracking-wide text-[9px]">IELTS Context Example</span>
                            <p className="italic bg-slate-50 dark:bg-slate-950 p-2.5 border border-slate-100 dark:border-slate-900 rounded-lg text-slate-900 dark:text-slate-100">
                              "{safeText(activeSelectedWord.exampleSentence)}"
                            </p>
                          </div>
                        )}

                        {/* Synonyms & Antonyms */}
                        <div className="grid grid-cols-2 gap-3 border-t border-slate-100 dark:border-slate-800 pt-3">
                          {activeSelectedWord.synonyms && activeSelectedWord.synonyms.length > 0 && (
                            <div>
                              <span className="font-extrabold text-slate-900 dark:text-slate-100 uppercase tracking-wide text-[9px] block mb-1">Synonyms</span>
                              <span className="text-slate-900 dark:text-white font-medium">
                                {Array.isArray(activeSelectedWord.synonyms) 
                                  ? activeSelectedWord.synonyms.map(safeText).filter(Boolean).join(', ') 
                                  : safeText(activeSelectedWord.synonyms)}
                              </span>
                            </div>
                          )}
                          {activeSelectedWord.antonyms && activeSelectedWord.antonyms.length > 0 && (
                            <div>
                              <span className="font-extrabold text-slate-900 dark:text-slate-100 uppercase tracking-wide text-[9px] block mb-1">Antonyms</span>
                              <span className="text-slate-900 dark:text-white font-medium">
                                {Array.isArray(activeSelectedWord.antonyms) 
                                  ? activeSelectedWord.antonyms.map(safeText).filter(Boolean).join(', ') 
                                  : safeText(activeSelectedWord.antonyms)}
                              </span>
                            </div>
                          )}
                        </div>

                        {/* Word Family */}
                        {activeSelectedWord.wordFamily && activeSelectedWord.wordFamily.length > 0 && (
                          <div className="border-t border-slate-100 dark:border-slate-800 pt-3">
                            <span className="font-extrabold text-slate-900 dark:text-slate-100 uppercase tracking-wide text-[9px] block mb-1">Word Family</span>
                            <div className="flex items-center space-x-1.5 flex-wrap font-medium">
                              {Array.isArray(activeSelectedWord.wordFamily) && activeSelectedWord.wordFamily.map((wf, idx) => (
                                <React.Fragment key={typeof wf === 'object' ? JSON.stringify(wf) : safeText(wf)}>
                                  {idx > 0 && <ChevronRight className="h-3 w-3 text-slate-900 dark:text-slate-100" />}
                                  <span className="text-slate-900 dark:text-white">
                                    {typeof wf === 'object' && wf !== null ? safeText((wf as any).word || JSON.stringify(wf)) : safeText(wf)}
                                  </span>
                                </React.Fragment>
                              ))}
                            </div>
                          </div>
                        )}
                      </div>
                    </Card>
                  ) : (
                    <div className="h-60 rounded-2xl border border-dashed border-slate-200 dark:border-slate-800 flex flex-col items-center justify-center text-slate-900 dark:text-white text-center p-6 space-y-2.5">
                      <Sparkles className="h-8 w-8 stroke-1 text-primary animate-pulse" />
                      <div>
                        <h4 className="font-bold text-xs">Vocabulary Details Panel</h4>
                        <p className="text-[10px] text-slate-900 dark:text-slate-100 max-w-xs mt-1">
                          Select any word from the list to inspect audio pronunciations, synonyms, collocations, and word family trees.
                        </p>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* TAB: FLASHCARD MODE */}
          {activeTab === 'flashcards' && <FlashcardView />}

          {/* TAB: QUIZ MODE */}
          {activeTab === 'quiz' && <QuizView />}

          {/* TAB: SRS PROGRESS */}
          {activeTab === 'progress' && <ProgressTrack />}
        </div>
      )}
    </div>
    </ErrorBoundary>
  );
};
export default VocabularyPage;
