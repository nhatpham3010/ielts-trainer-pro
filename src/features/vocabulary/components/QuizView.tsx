// src/features/vocabulary/components/QuizView.tsx
import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useVocabularyStore } from '../../../store/useVocabularyStore';
import { useAuthStore } from '../../../store/useAuthStore';
import { 
  Trophy, 
  RotateCcw, 
  CheckCircle, 
  XCircle, 
  ArrowRight, 
  BookOpen,
  Award,
  Clock,
  Sparkles
} from 'lucide-react';
import { Button } from '../../../components/ui/Button';

interface CompiledQuestion {
  wordId: string;
  wordName: string;
  type: 'MCQ' | 'MATCH' | 'FILL_IN_BLANK';
  questionTypeName?: string;
  prompt: string;
  options: string[];
  correctAnswer: string;
  exampleSentence?: string;
  ipa?: string;
}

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

export const QuizView: React.FC = () => {
  const { user } = useAuthStore();
  const { vocabulary, logQuizResults } = useVocabularyStore();

  const [quizStarted, setQuizStarted] = useState(false);
  const [questions, setQuestions] = useState<CompiledQuestion[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [selectedAnswer, setSelectedAnswer] = useState<string | null>(null);
  const [isAnswered, setIsAnswered] = useState(false);
  const [score, setScore] = useState(0);
  const [completed, setCompleted] = useState(false);
  const [userAnswers, setUserAnswers] = useState<string[]>([]);

  // Compile a new random quiz of 10 questions using the library
  const startNewQuiz = () => {
    if (vocabulary.length < 5) return;

    // Shuffle vocabulary list
    const shuffled = [...vocabulary].sort(() => 0.5 - Math.random());
    const selectedWords = shuffled.slice(0, 10);

    const compiled: CompiledQuestion[] = selectedWords.map((wordItem) => {
      // Pick random question type
      const types: ('MCQ' | 'FILL_IN_BLANK' | 'SYNONYM_MATCH' | 'ANTONYM_MATCH' | 'MEANING_MATCH')[] = [
        'MCQ', 'FILL_IN_BLANK', 'SYNONYM_MATCH', 'ANTONYM_MATCH', 'MEANING_MATCH'
      ];
      let questionType = types[Math.floor(Math.random() * types.length)];

      // Fallbacks if synonyms/antonyms are missing
      if (questionType === 'SYNONYM_MATCH' && (!wordItem.synonyms || wordItem.synonyms.length === 0)) {
        questionType = 'MCQ';
      }
      if (questionType === 'ANTONYM_MATCH' && (!wordItem.antonyms || wordItem.antonyms.length === 0)) {
        questionType = 'MCQ';
      }

      let prompt = '';
      let options: string[] = [];
      let correctAnswer = '';
      let questionTypeName = '';

      if (questionType === 'MCQ') {
        prompt = `What is the correct definition of the word: "${wordItem.word}"?`;
        correctAnswer = wordItem.definition;
        questionTypeName = 'Meaning Multiple Choice';
        const distractors = vocabulary
          .filter(v => v.id !== wordItem.id)
          .sort(() => 0.5 - Math.random())
          .slice(0, 3)
          .map(d => d.definition);
        options = [correctAnswer, ...distractors];
      } else if (questionType === 'MEANING_MATCH') {
        prompt = `Which word matches this meaning: "${wordItem.definition}"?`;
        correctAnswer = wordItem.word;
        questionTypeName = 'Word Recall Matching';
        const distractors = vocabulary
          .filter(v => v.id !== wordItem.id)
          .sort(() => 0.5 - Math.random())
          .slice(0, 3)
          .map(d => d.word);
        options = [correctAnswer, ...distractors];
      } else if (questionType === 'SYNONYM_MATCH') {
        prompt = `Which of the following is a synonym of the word: "${wordItem.word}"?`;
        correctAnswer = wordItem.synonyms ? wordItem.synonyms[Math.floor(Math.random() * wordItem.synonyms.length)] : '';
        questionTypeName = 'Synonym Matching';
        const currentSyns = wordItem.synonyms || [];
        const distractors = vocabulary
          .filter(v => v.id !== wordItem.id && v.word !== wordItem.word && !currentSyns.includes(v.word))
          .sort(() => 0.5 - Math.random())
          .slice(0, 3)
          .map(d => d.word);
        options = [correctAnswer, ...distractors];
      } else if (questionType === 'ANTONYM_MATCH') {
        prompt = `Which of the following is an antonym of the word: "${wordItem.word}"?`;
        correctAnswer = wordItem.antonyms ? wordItem.antonyms[Math.floor(Math.random() * wordItem.antonyms.length)] : '';
        questionTypeName = 'Antonym Matching';
        const currentAnts = wordItem.antonyms || [];
        const distractors = vocabulary
          .filter(v => v.id !== wordItem.id && v.word !== wordItem.word && !currentAnts.includes(v.word))
          .sort(() => 0.5 - Math.random())
          .slice(0, 3)
          .map(d => d.word);
        options = [correctAnswer, ...distractors];
      } else {
        // FILL_IN_BLANK
        const blankedSentence = wordItem.exampleSentence.replace(
          new RegExp(wordItem.word, 'gi'),
          '__________'
        );
        prompt = `Complete the academic sentence: "${blankedSentence}"`;
        correctAnswer = wordItem.word;
        questionTypeName = 'Fill in the Blank';
        const distractors = vocabulary
          .filter(v => v.id !== wordItem.id)
          .sort(() => 0.5 - Math.random())
          .slice(0, 3)
          .map(d => d.word);
        options = [correctAnswer, ...distractors];
      }

      // Shuffle options
      options = options.filter(Boolean).sort(() => 0.5 - Math.random());
      // Ensure we always have 4 unique options (or at least no duplicates)
      options = Array.from(new Set(options));

      return {
        wordId: wordItem.id,
        wordName: wordItem.word,
        type: questionType === 'MCQ' || questionType === 'MEANING_MATCH' ? 'MCQ' : questionType === 'FILL_IN_BLANK' ? 'FILL_IN_BLANK' : 'MATCH',
        questionTypeName,
        prompt,
        options,
        correctAnswer,
        exampleSentence: wordItem.exampleSentence,
        ipa: wordItem.ipa
      };
    });

    setQuestions(compiled);
    setCurrentIndex(0);
    setSelectedAnswer(null);
    setIsAnswered(false);
    setScore(0);
    setCompleted(false);
    setUserAnswers([]);
    setQuizStarted(true);
  };

  const handleAnswerSubmit = (option: string) => {
    if (isAnswered) return;
    setSelectedAnswer(option);
    setIsAnswered(true);

    setUserAnswers(prev => {
      const next = [...prev];
      next[currentIndex] = option;
      return next;
    });

    if (option === questions[currentIndex].correctAnswer) {
      setScore(prev => prev + 1);
    }
  };

  const handleNextQuestion = async () => {
    if (currentIndex < questions.length - 1) {
      setCurrentIndex(prev => prev + 1);
      setSelectedAnswer(null);
      setIsAnswered(false);
    } else {
      setCompleted(true);
      if (user) {
        const accuracy = Math.round((score / questions.length) * 100);
        await logQuizResults(user.id, score, questions.length, accuracy);
      }
    }
  };

  if (vocabulary === undefined) {
    return (
      <div className="flex h-60 w-full items-center justify-center">
        <div className="flex flex-col items-center space-y-3">
          <div className="h-8 w-8 animate-spin rounded-full border-4 border-slate-200 border-t-primary" />
          <span className="text-xs font-semibold text-slate-900 dark:text-white">Loading quiz content...</span>
        </div>
      </div>
    );
  }

  if (vocabulary.length === 0) {
    return (
      <div className="max-w-md mx-auto bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-8 text-center space-y-4 shadow-sm">
        <BookOpen className="h-10 w-10 text-primary mx-auto" />
        <h2 className="text-base font-bold text-slate-900 dark:text-white">Library Empty</h2>
        <p className="text-xs text-slate-900 dark:text-slate-100">
          No vocabulary words are loaded. Please initialize the lexical archive first before launching the quiz.
        </p>
      </div>
    );
  }

  if (!quizStarted) {
    return (
      <div className="max-w-md mx-auto bg-white dark:bg-slate-900 border border-slate-200/85 dark:border-slate-800/80 rounded-2xl p-6 sm:p-8 text-center shadow-premium space-y-6">
        <div className="h-16 w-16 bg-blue-50 dark:bg-blue-950/30 rounded-2xl flex items-center justify-center mx-auto text-primary border border-blue-100/30 dark:border-blue-900/40">
          <BookOpen className="h-8 w-8" />
        </div>
        
        <div className="space-y-2">
          <h2 className="text-xl font-extrabold text-slate-900 dark:text-white font-sans">IELTS Vocabulary Quiz</h2>
          <p className="text-xs text-slate-900 dark:text-slate-100 leading-relaxed max-w-sm mx-auto">
            Test your lexical resource skills with random academic word puzzles. Earn daily study goal minutes on completion!
          </p>
        </div>

        <div className="bg-slate-50 dark:bg-slate-950/45 rounded-xl p-4 text-left space-y-2 text-[11px] text-slate-900 dark:text-slate-100 border border-slate-100 dark:border-slate-800">
          <div className="flex items-center space-x-2">
            <span className="h-1.5 w-1.5 rounded-full bg-primary" />
            <span><span className="font-bold">10 Questions</span> compiled from library</span>
          </div>
          <div className="flex items-center space-x-2">
            <span className="h-1.5 w-1.5 rounded-full bg-primary" />
            <span>Multiple Choice, Fill in Blank, Synonyms & Antonyms</span>
          </div>
          <div className="flex items-center space-x-2">
            <span className="h-1.5 w-1.5 rounded-full bg-primary" />
            <span>Earns +5 min study credit upon submission</span>
          </div>
        </div>

        <Button
          onClick={startNewQuiz}
          disabled={vocabulary.length < 5}
          className="w-full bg-primary hover:bg-primary/95 text-white font-bold py-3 rounded-xl shadow-sm text-xs transition-transform hover:scale-[1.015]"
        >
          {vocabulary.length < 5 ? 'Load more words to unlock quiz' : 'Launch Vocabulary Quiz'}
        </Button>
      </div>
    );
  }

  if (completed) {
    const accuracy = Math.round((score / questions.length) * 100);
    const incorrectQuestions = questions.filter((q, idx) => userAnswers[idx] !== q.correctAnswer);

    return (
      <div className="max-w-xl mx-auto bg-white dark:bg-slate-900 border border-slate-200/85 dark:border-slate-800/80 rounded-2xl p-6 sm:p-8 shadow-premium space-y-6">
        <div className="text-center space-y-2">
          <div className="relative mx-auto h-20 w-20 flex items-center justify-center rounded-full bg-amber-50 dark:bg-amber-900/20 text-amber-500 border border-amber-100 dark:border-amber-900/50">
            <Trophy className="h-10 w-10 animate-bounce" />
            <Sparkles className="absolute -top-1 -right-1 h-5 w-5 text-yellow-500 animate-spin" />
          </div>

          <div className="space-y-1">
            <h2 className="text-xl font-extrabold text-slate-900 dark:text-white font-sans">Quiz Completed!</h2>
            <p className="text-xs text-slate-900 dark:text-slate-100">Your score has been logged to your daily study progress.</p>
          </div>
        </div>

        {/* Results grid */}
        <div className="grid grid-cols-2 gap-3 pt-2">
          <div className="bg-slate-50 dark:bg-slate-950/30 p-3.5 rounded-xl border border-slate-100 dark:border-slate-800 text-center text-slate-900 dark:text-white">
            <span className="text-[10px] font-bold text-slate-900 dark:text-slate-200 uppercase tracking-wider block">Final Score</span>
            <span className="text-xl font-extrabold text-slate-900 dark:text-white font-sans mt-1 block">
              {score} / {questions.length}
            </span>
          </div>
          <div className="bg-slate-50 dark:bg-slate-950/30 p-3.5 rounded-xl border border-slate-100 dark:border-slate-800 text-center text-slate-900 dark:text-white">
            <span className="text-[10px] font-bold text-slate-900 dark:text-slate-200 uppercase tracking-wider block">Accuracy</span>
            <span className={`text-xl font-extrabold font-sans mt-1 block ${accuracy >= 70 ? 'text-emerald-600 dark:text-emerald-400' : 'text-amber-605 dark:text-amber-400'}`}>
              {accuracy}%
            </span>
          </div>
        </div>

        {/* Motivation feedback */}
        <div className="rounded-lg bg-blue-50/50 dark:bg-blue-950/20 border border-blue-100/30 p-3 text-[11px] leading-relaxed text-slate-900 dark:text-slate-100">
          {accuracy >= 80 ? (
            <p>🎉 <span className="font-bold">Spectacular!</span> Your vocabulary resources easily hit Band 7.5+ performance standards. Keep it up!</p>
          ) : accuracy >= 60 ? (
            <p>👍 <span className="font-bold">Good effort!</span> Continue reviewing your Spaced Repetition flashcards to strengthen weak word families.</p>
          ) : (
            <p>💡 <span className="font-bold">Keep practicing!</span> Reviewing words daily in Leitner boxes will improve definition recall and accuracy scores.</p>
          )}
        </div>

        {/* Incorrect Answers Review Panel */}
        {incorrectQuestions.length > 0 && (
          <div className="space-y-3 pt-2 text-left">
            <h3 className="text-xs font-bold text-slate-900 dark:text-white uppercase tracking-wider">
              Review Incorrect Answers ({incorrectQuestions.length})
            </h3>
            <div className="space-y-3 max-h-80 overflow-y-auto pr-1 custom-scrollbar">
              {incorrectQuestions.map((q, idx) => {
                const originalIndex = questions.findIndex(item => item.wordId === q.wordId);
                const userAnswer = userAnswers[originalIndex];
                return (
                  <div key={idx} className="bg-slate-50/55 dark:bg-slate-950/40 p-4 border border-slate-150 dark:border-slate-850 rounded-xl space-y-2.5 text-xs text-slate-900 dark:text-white">
                    <div className="flex items-center justify-between">
                      <span className="bg-blue-50 text-primary dark:bg-blue-905/40 dark:text-blue-300 px-2 py-0.5 rounded text-[9px] font-bold uppercase">
                        {stripMarkdown(q.questionTypeName)}
                      </span>
                      <span className="text-[10px] text-slate-900 dark:text-white font-bold">
                        {stripMarkdown(q.wordName)} {q.ipa && `(${stripMarkdown(q.ipa)})`}
                      </span>
                    </div>
                    
                    <p className="font-bold text-slate-900 dark:text-white pr-2 leading-normal">
                      {stripMarkdown(q.prompt)}
                    </p>
                    
                    <div className="space-y-1.5 bg-white dark:bg-slate-900/60 p-2.5 rounded-lg border border-slate-100 dark:border-slate-800">
                      <div className="flex items-center text-red-700 dark:text-red-300 gap-1.5 font-bold">
                        <XCircle className="h-4 w-4 shrink-0 text-red-500" />
                        <span>Your Answer: {stripMarkdown(userAnswer || '(No Answer)')}</span>
                      </div>
                      <div className="flex items-center text-emerald-800 dark:text-emerald-300 gap-1.5 font-bold">
                        <CheckCircle className="h-4 w-4 shrink-0 text-emerald-500" />
                        <span>Correct Answer: {stripMarkdown(q.correctAnswer)}</span>
                      </div>
                    </div>

                    {q.exampleSentence && (
                      <p className="italic text-slate-900 dark:text-white bg-slate-100/30 dark:bg-slate-900/20 p-2 rounded text-[10px] leading-relaxed">
                        "{stripMarkdown(q.exampleSentence)}"
                      </p>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        )}

        <div className="flex space-x-3 pt-2">
          <Button
            onClick={() => setQuizStarted(false)}
            variant="outline"
            className="flex-1 text-xs h-11 border-slate-200 text-slate-900 hover:bg-slate-100 dark:border-slate-800 dark:text-white dark:hover:bg-slate-800 rounded-xl"
          >
            Back to Library
          </Button>
          <Button
            onClick={startNewQuiz}
            className="flex-1 bg-primary hover:bg-primary/95 text-white text-xs h-11 rounded-xl shadow-sm"
          >
            <RotateCcw className="h-3.5 w-3.5 mr-2" />
            <span>Retake Quiz</span>
          </Button>
        </div>
      </div>
    );
  }

  const currentQuestion = questions[currentIndex];

  return (
    <div className="max-w-xl mx-auto space-y-6">
      {/* Quiz Header Progress Indicators */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200/85 dark:border-slate-800/80 rounded-xl p-4 flex items-center justify-between text-xs shadow-sm">
        <div className="flex items-center space-x-2 font-bold text-slate-900 dark:text-white">
          <Award className="h-4 w-4 text-primary" />
          <span>Question <span className="font-bold">{currentIndex + 1}</span> of <span className="font-bold">{questions.length}</span></span>
        </div>
        <div className="w-24 bg-slate-100 dark:bg-slate-800 h-2 rounded-full overflow-hidden">
          <div 
            className="h-full bg-primary transition-all duration-300" 
            style={{ width: `${((currentIndex + 1) / questions.length) * 100}%` }}
          />
        </div>
        <div className="font-bold text-slate-900 dark:text-white flex items-center space-x-1">
          <Clock className="h-3.5 w-3.5 text-primary" />
          <span>Score: {score}</span>
        </div>
      </div>

      {/* Current Question Display Card */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200/85 dark:border-slate-800/80 rounded-2xl p-5 sm:p-6 shadow-sm space-y-5">
        <div className="flex items-center justify-between">
          <span className="bg-blue-50 border border-blue-100 text-primary dark:bg-blue-900/20 dark:text-blue-400 dark:border-blue-900/50 px-2.5 py-0.5 rounded-full text-[9px] font-bold uppercase tracking-wider">
            {stripMarkdown(currentQuestion.questionTypeName || (currentQuestion.type === 'MCQ' ? 'Meaning Match' : currentQuestion.type === 'MATCH' ? 'Word Recall' : 'Fill in Blank'))}
          </span>
          <span className="text-[10px] text-slate-900 dark:text-white font-semibold italic">
            IELTS Practice
          </span>
        </div>

        {/* Question Prompt */}
        <h3 className="text-sm font-extrabold text-slate-900 dark:text-white leading-relaxed font-sans pt-1">
          {stripMarkdown(currentQuestion.prompt)}
        </h3>

        {/* Quiz Options Deck */}
        <div className="space-y-2.5 pt-2">
          {currentQuestion.options.map((option, index) => {
            const isSelected = selectedAnswer === option;
            const isCorrect = option === currentQuestion.correctAnswer;
            
            let btnClass = "w-full text-left p-3.5 rounded-xl border text-xs font-semibold transition-all duration-200 flex items-center justify-between ";
            
            if (!isAnswered) {
              btnClass += "border-slate-200 bg-slate-50/50 text-slate-900 hover:border-primary/40 hover:bg-slate-100/50 dark:border-slate-800 dark:bg-slate-900 dark:text-white dark:hover:bg-slate-800";
            } else {
              if (isCorrect) {
                btnClass += "border-emerald-500 bg-emerald-50/70 text-emerald-900 dark:bg-emerald-900/20 dark:text-emerald-400 dark:border-emerald-800";
              } else if (isSelected) {
                btnClass += "border-red-500 bg-red-50/70 text-red-900 dark:bg-red-900/20 dark:text-red-400 dark:border-red-800";
              } else {
                btnClass += "border-slate-200 bg-slate-50/30 text-slate-900 dark:border-slate-800 dark:bg-slate-900/40 dark:text-slate-100";
              }
            }

            return (
              <button
                key={index}
                disabled={isAnswered}
                onClick={() => handleAnswerSubmit(option)}
                className={btnClass}
              >
                <span className="leading-relaxed">{stripMarkdown(option)}</span>
                {isAnswered && isCorrect && <CheckCircle className="h-4.5 w-4.5 text-emerald-600 shrink-0 ml-2" />}
                {isAnswered && isSelected && !isCorrect && <XCircle className="h-4.5 w-4.5 text-red-650 shrink-0 ml-2" />}
              </button>
            );
          })}
        </div>

        {/* Explanation & Next Step Block */}
        <AnimatePresence>
          {isAnswered && (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="space-y-4 pt-3 border-t border-slate-100 dark:border-slate-800"
            >
              <div className="rounded-xl bg-blue-50/50 dark:bg-blue-950/20 border border-blue-100/30 p-3 text-[11px] leading-relaxed text-slate-900 dark:text-slate-100 text-left">
                <span className="font-extrabold text-primary dark:text-blue-400 block mb-0.5 uppercase tracking-wide text-[9px]">
                  Lexical Highlight: {stripMarkdown(currentQuestion.wordName)}
                </span>
                <p>
                  <span className="font-bold">Pronunciation:</span> {stripMarkdown(currentQuestion.ipa)} | <span className="font-bold">Meaning:</span> {stripMarkdown(questions[currentIndex].correctAnswer)}
                </p>
                {currentQuestion.exampleSentence && (
                  <p className="mt-2 italic border-l border-blue-200 pl-2 leading-relaxed">
                    "{stripMarkdown(currentQuestion.exampleSentence)}"
                  </p>
                )}
              </div>

              <div className="flex justify-end">
                <Button
                  onClick={handleNextQuestion}
                  className="bg-primary hover:bg-primary/95 text-white font-bold px-5 py-2.5 rounded-xl shadow-sm text-xs flex items-center space-x-1.5"
                >
                  <span>{currentIndex < questions.length - 1 ? 'Next Question' : 'Submit Score'}</span>
                  <ArrowRight className="h-4 w-4" />
                </Button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
};
