// src/features/vocabulary/components/FlashcardView.tsx
import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useVocabularyStore } from '../../../store/useVocabularyStore';
import { useAuthStore } from '../../../store/useAuthStore';
import { 
  Sparkles, 
  RefreshCw, 
  CheckCircle2, 
  XCircle, 
  ArrowRight, 
  HelpCircle, 
  Layers,
  GraduationCap
} from 'lucide-react';
import { Button } from '../../../components/ui/Button';

const safeText = (val: any): string => {
  if (val === undefined || val === null) return '';
  if (val instanceof RegExp) return val.source;
  if (typeof val === 'object') {
    return val.message || JSON.stringify(val);
  }
  return String(val);
};

const stripMarkdown = (val: any): string => {
  const text = safeText(val);
  return text
    .replace(/\*\*/g, "")
    .replace(/__/g, "")
    .replace(/`/g, "")
    .trim();
};

export const FlashcardView: React.FC = () => {
  const { user } = useAuthStore();
  const { vocabulary, updateSRS } = useVocabularyStore();
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isFlipped, setIsFlipped] = useState(false);
  const [sessionReviewed, setSessionReviewed] = useState(0);

  // Filter cards to review: prioritize cards in Box 1-4, or those due,
  // but for a rich sandbox demo, we allow reviewing all cards sequentially,
  // showing the box number clearly on each card.
  const cards = vocabulary;

  if (!user) {
    return (
      <div className="p-8 text-center bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl">
        <p className="text-sm text-slate-900 dark:text-white">Please log in to start reviewing flashcards.</p>
      </div>
    );
  }

  if (cards === undefined) {
    return (
      <div className="p-12 text-center bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl">
        <div className="h-6 w-6 animate-spin rounded-full border-2 border-slate-200 border-t-primary mx-auto mb-2" />
        <p className="text-xs text-slate-900 dark:text-white font-semibold">Loading review cards...</p>
      </div>
    );
  }

  if (cards.length === 0) {
    return (
      <div className="p-12 text-center bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl space-y-4">
        <Layers className="h-10 w-10 text-primary mx-auto" />
        <h3 className="text-base font-bold text-slate-900 dark:text-white">Library Empty</h3>
        <p className="text-xs text-slate-900 dark:text-slate-100">No vocabulary words are loaded in the database yet.</p>
      </div>
    );
  }

  const currentCard = cards[currentIndex];

  if (!currentCard) {
    return (
      <div className="p-12 text-center bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl">
        <p className="text-xs text-slate-900 dark:text-white">No active card available in the review deck.</p>
      </div>
    );
  }

  const handleSRSAction = async (isCorrect: boolean) => {
    setIsFlipped(false);
    // Delay index change slightly to allow flip back animation
    setTimeout(async () => {
      await updateSRS(user.id, currentCard.id, isCorrect);
      setSessionReviewed(prev => prev + 1);
      if (currentIndex < cards.length - 1) {
        setCurrentIndex(prev => prev + 1);
      } else {
        // Wrap around to beginning of deck
        setCurrentIndex(0);
      }
    }, 200);
  };

  const handleNext = () => {
    setIsFlipped(false);
    setTimeout(() => {
      if (currentIndex < cards.length - 1) {
        setCurrentIndex(prev => prev + 1);
      } else {
        setCurrentIndex(0);
      }
    }, 200);
  };

  return (
    <div className="max-w-xl mx-auto space-y-6">
      {/* Session Progress Stats */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200/85 dark:border-slate-800/80 rounded-xl p-4 flex items-center justify-between text-xs shadow-sm">
        <div className="flex items-center space-x-2 text-slate-900 dark:text-white font-semibold">
          <Layers className="h-4 w-4 text-primary" />
          <span>Session Reviews: <span className="font-bold">{sessionReviewed}</span></span>
        </div>
        <div className="text-slate-900 dark:text-white font-semibold">
          Card <span className="font-bold">{currentIndex + 1}</span> of <span className="font-bold">{cards.length}</span>
        </div>
      </div>

      {/* 3D Flashcard Container with conditional rendering flip */}
      <div 
        className="w-full h-80 cursor-pointer relative"
        onClick={() => setIsFlipped(!isFlipped)}
      >
        <AnimatePresence mode="wait">
          {!isFlipped ? (
            <motion.div
              key="front"
              initial={{ rotateY: -90, opacity: 0 }}
              animate={{ rotateY: 0, opacity: 1 }}
              exit={{ rotateY: 90, opacity: 0 }}
              transition={{ duration: 0.25 }}
              className="absolute inset-0 w-full h-full rounded-2xl bg-gradient-to-br from-white to-slate-50/50 dark:from-slate-900 dark:to-slate-950/70 border border-slate-200/90 dark:border-slate-800/80 shadow-md p-6 flex flex-col items-center justify-between"
            >
              {/* Box difficulty top tags */}
              <div className="w-full flex items-center justify-between">
                <span className="bg-blue-50 border border-blue-100 text-primary dark:bg-blue-950/40 dark:text-blue-400 dark:border-blue-900/50 px-2 py-0.5 rounded-full text-[9px] font-bold uppercase tracking-wider">
                  Leitner Box {stripMarkdown(typeof currentCard.box === 'object' && currentCard.box !== null ? (currentCard.box as any).box : (currentCard.box || 1))}
                </span>
                <span className="bg-slate-100 dark:bg-slate-800 text-slate-900 dark:text-white px-2 py-0.5 rounded-full text-[9px] font-bold">
                  IELTS Band {typeof currentCard.bandDifficulty === 'number' ? currentCard.bandDifficulty.toFixed(1) : parseFloat(stripMarkdown(currentCard.bandDifficulty || '0')).toFixed(1)}
                </span>
              </div>

              {/* Word Centerpiece */}
              <div className="text-center space-y-3">
                <h2 className="text-4xl font-extrabold text-slate-900 dark:text-white tracking-tight leading-none font-sans">
                  {stripMarkdown(currentCard.word)}
                </h2>
                <p className="text-xs text-slate-900 dark:text-slate-100 font-medium italic">
                  ({stripMarkdown(currentCard.partOfSpeech)})
                </p>
                <p className="text-[10px] text-slate-900 dark:text-slate-200 font-semibold italic">
                  {stripMarkdown(currentCard.ipa)}
                </p>
              </div>

              {/* Tap prompt footer */}
              <div className="text-[10px] text-slate-900 dark:text-white flex items-center space-x-1.5 font-bold animate-pulse">
                <RefreshCw className="h-3.5 w-3.5 text-primary" />
                <span>Tap card to view details</span>
              </div>
            </motion.div>
          ) : (
            <motion.div
              key="back"
              initial={{ rotateY: 90, opacity: 0 }}
              animate={{ rotateY: 0, opacity: 1 }}
              exit={{ rotateY: -90, opacity: 0 }}
              transition={{ duration: 0.25 }}
              className="absolute inset-0 w-full h-full rounded-2xl bg-gradient-to-br from-slate-55 to-white dark:from-slate-950 dark:to-slate-900 border border-slate-200/90 dark:border-slate-800/80 shadow-md p-6 flex flex-col justify-between overflow-y-auto custom-scrollbar"
            >
              {/* Pronunciation & Categories */}
              <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-2">
                <div className="space-y-0.5">
                  <h3 className="font-extrabold text-sm text-slate-900 dark:text-white leading-none">{stripMarkdown(currentCard.word)}</h3>
                  <p className="text-[10px] font-semibold text-slate-900 dark:text-slate-100 italic">{stripMarkdown(currentCard.ipa)}</p>
                </div>
                <span className="bg-emerald-50 border border-emerald-100 text-emerald-700 dark:bg-emerald-950/20 dark:text-emerald-400 dark:border-emerald-900/50 px-2 py-0.5 rounded-full text-[9px] font-bold uppercase tracking-wider">
                  {stripMarkdown(currentCard.category || 'General')}
                </span>
              </div>

              {/* Meaning & Content */}
              <div className="space-y-3 my-3 text-xs leading-relaxed text-slate-900 dark:text-white">
                {/* Definition */}
                <div>
                  <span className="font-bold text-slate-900 dark:text-slate-100">Meaning: </span>
                  <span className="text-slate-900 dark:text-white">{stripMarkdown(currentCard.definition)}</span>
                </div>

                {/* Examples */}
                {currentCard.exampleSentence && (
                  <div className="bg-blue-50/50 dark:bg-blue-950/15 border-l-2 border-primary/50 p-2 rounded-r-md text-[11px] italic text-slate-900 dark:text-slate-100">
                    "{stripMarkdown(currentCard.exampleSentence)}"
                  </div>
                )}

                {/* Collocations */}
                {currentCard.collocations && currentCard.collocations.length > 0 && (
                  <div>
                    <span className="font-bold text-slate-900 dark:text-slate-100">Collocations: </span>
                    <span className="font-semibold text-slate-950 dark:text-white">
                      {Array.isArray(currentCard.collocations) 
                        ? currentCard.collocations.map(stripMarkdown).filter(Boolean).join(', ') 
                        : stripMarkdown(currentCard.collocations)}
                    </span>
                  </div>
                )}

                {/* Synonyms & Antonyms */}
                <div className="grid grid-cols-2 gap-2 text-[10px] pt-1">
                  {currentCard.synonyms && currentCard.synonyms.length > 0 && (
                    <div>
                      <span className="font-bold text-slate-900 dark:text-slate-100">Synonyms: </span>
                      <span className="text-slate-950 dark:text-white font-medium">
                        {Array.isArray(currentCard.synonyms) 
                          ? currentCard.synonyms.map(stripMarkdown).filter(Boolean).join(', ') 
                          : stripMarkdown(currentCard.synonyms)}
                      </span>
                    </div>
                  )}
                  {currentCard.antonyms && currentCard.antonyms.length > 0 && (
                    <div>
                      <span className="font-bold text-slate-900 dark:text-slate-100">Antonyms: </span>
                      <span className="text-slate-950 dark:text-white font-medium">
                        {Array.isArray(currentCard.antonyms) 
                          ? currentCard.antonyms.map(stripMarkdown).filter(Boolean).join(', ') 
                          : stripMarkdown(currentCard.antonyms)}
                      </span>
                    </div>
                  )}
                </div>

                {/* Word Family */}
                {currentCard.wordFamily && currentCard.wordFamily.length > 0 && (
                  <div className="text-[10px]">
                    <span className="font-bold text-slate-900 dark:text-slate-100">Word Family: </span>
                    <span className="text-slate-950 dark:text-white italic">
                      {Array.isArray(currentCard.wordFamily) 
                        ? currentCard.wordFamily.map(stripMarkdown).filter(Boolean).join(' ➔ ') 
                        : stripMarkdown(currentCard.wordFamily)}
                    </span>
                  </div>
                )}
              </div>

              {/* Back tap prompt */}
              <div className="text-[9px] text-slate-900 dark:text-slate-100 text-center font-semibold pt-1 border-t border-slate-100 dark:border-slate-800">
                Tap card to flip back
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* SRS leitner boxes action deck */}
      <div className="flex justify-center items-center space-x-3">
        <Button
          onClick={(e) => {
            e.stopPropagation();
            handleSRSAction(false);
          }}
          className="flex-1 bg-red-50 hover:bg-red-100 border border-red-200 dark:bg-red-905/20 dark:hover:bg-red-905/40 dark:border-red-900/50 text-red-650 dark:text-red-400 font-bold py-2.5 rounded-xl text-xs shadow-sm flex items-center justify-center space-x-2"
        >
          <XCircle className="h-4.5 w-4.5" />
          <span>Again (Reset Box 1)</span>
        </Button>

        <Button
          onClick={(e) => {
            e.stopPropagation();
            handleSRSAction(true);
          }}
          className="flex-1 bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 dark:bg-emerald-905/20 dark:hover:bg-emerald-905/40 dark:border-emerald-900/50 text-emerald-750 dark:text-emerald-400 font-bold py-2.5 rounded-xl text-xs shadow-sm flex items-center justify-center space-x-2"
        >
          <CheckCircle2 className="h-4.5 w-4.5" />
          <span>Got It (Box +1)</span>
        </Button>

        <Button
          size="sm"
          variant="outline"
          onClick={(e) => {
            e.stopPropagation();
            handleNext();
          }}
          className="h-10 px-3 rounded-xl border-slate-200 text-slate-900 hover:bg-slate-100 dark:border-slate-800 dark:text-white dark:hover:bg-slate-800"
          title="Skip Word"
        >
          <ArrowRight className="h-4 w-4" />
        </Button>
      </div>
    </div>
  );
};
