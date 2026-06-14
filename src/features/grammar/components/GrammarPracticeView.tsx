// src/features/grammar/components/GrammarPracticeView.tsx
import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useGrammarStore } from '../../../store/useGrammarStore';
import { useAuthStore } from '../../../store/useAuthStore';
import { GrammarItem, GrammarQuestion } from '../../../types';
import { 
  Trophy, 
  RotateCcw, 
  CheckCircle, 
  XCircle, 
  ArrowRight, 
  BookOpen,
  Award,
  HelpCircle,
  AlertCircle,
  Lightbulb
} from 'lucide-react';
import { Button } from '../../../components/ui/Button';

// Reusable stripMarkdown helper to clean all user-facing output
const stripMarkdown = (value: string | undefined | null): string => {
  if (value === undefined || value === null) return '';
  const str = typeof value === 'object' ? (value as any).message || JSON.stringify(value) : String(value);
  return str
    .replace(/\*\*/g, "")
    .replace(/__/g, "")
    .replace(/`/g, "")
    .trim();
};

interface GrammarPracticeViewProps {
  preselectedTopic: GrammarItem | null;
  onClearPreselected: () => void;
}

export const GrammarPracticeView: React.FC<GrammarPracticeViewProps> = ({ 
  preselectedTopic, 
  onClearPreselected 
}) => {
  const { user } = useAuthStore();
  const { topics, addPracticeLog } = useGrammarStore();

  const [activeTopic, setActiveTopic] = useState<GrammarItem | null>(null);
  const [practiceStarted, setPracticeStarted] = useState(false);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [selectedAnswer, setSelectedAnswer] = useState<string | null>(null);
  const [fillInText, setFillInText] = useState('');
  const [isAnswered, setIsAnswered] = useState(false);
  const [score, setScore] = useState(0);
  const [completed, setCompleted] = useState(false);
  
  // Track details of answers for the results screen
  const [userAnswers, setUserAnswers] = useState<{ questionId: string; userAnswer: string; isCorrect: boolean }[]>([]);

  // If a topic is preselected via "Practice This Topic", activate it
  useEffect(() => {
    if (preselectedTopic) {
      setActiveTopic(preselectedTopic);
      setPracticeStarted(false);
      setCompleted(false);
      setCurrentIndex(0);
      setIsAnswered(false);
      setSelectedAnswer(null);
      setFillInText('');
      setScore(0);
      setUserAnswers([]);
    }
  }, [preselectedTopic]);

  const handleStartPractice = () => {
    if (!activeTopic || !activeTopic.practiceQuestions || activeTopic.practiceQuestions.length === 0) return;
    setPracticeStarted(true);
    setCurrentIndex(0);
    setSelectedAnswer(null);
    setFillInText('');
    setIsAnswered(false);
    setScore(0);
    setCompleted(false);
    setUserAnswers([]);
  };

  const handleAnswerSubmit = (answer: string) => {
    if (isAnswered || !activeTopic || !activeTopic.practiceQuestions) return;
    
    const question = activeTopic.practiceQuestions[currentIndex];
    const normalizedUserAnswer = answer.trim().toLowerCase();
    const normalizedCorrectAnswer = question.correctAnswer.trim().toLowerCase();
    const isCorrect = normalizedUserAnswer === normalizedCorrectAnswer;

    setSelectedAnswer(answer);
    setIsAnswered(true);

    if (isCorrect) {
      setScore((prev) => prev + 1);
    }

    setUserAnswers((prev) => [
      ...prev,
      {
        questionId: question.id,
        userAnswer: answer,
        isCorrect
      }
    ]);
  };

  const handleNextQuestion = async () => {
    if (!activeTopic || !activeTopic.practiceQuestions) return;

    if (currentIndex < activeTopic.practiceQuestions.length - 1) {
      setCurrentIndex((prev) => prev + 1);
      setSelectedAnswer(null);
      setFillInText('');
      setIsAnswered(false);
    } else {
      setCompleted(true);
      if (user && activeTopic) {
        await addPracticeLog(user.id, activeTopic.id, score, activeTopic.practiceQuestions.length);
      }
      onClearPreselected(); // Clean parent context when finished
    }
  };

  const handleRetake = () => {
    handleStartPractice();
  };

  const handleExit = () => {
    setPracticeStarted(false);
    setCompleted(false);
    setActiveTopic(null);
    onClearPreselected();
  };

  // Helper for difficulty labels
  const getDifficultyLabel = (diff: string) => {
    switch (diff) {
      case 'BEGINNER': return 'Beginner';
      case 'INTERMEDIATE': return 'Intermediate';
      case 'ADVANCED': return 'Advanced';
      default: return diff;
    }
  };

  // 1. Selector screen if practice has not started
  if (!practiceStarted && !completed) {
    return (
      <div className="max-w-md mx-auto bg-white dark:bg-slate-900 border border-slate-200/85 dark:border-slate-800/80 rounded-2xl p-6 sm:p-8 shadow-premium space-y-6">
        <div className="h-16 w-16 bg-blue-50 dark:bg-blue-950/30 rounded-2xl flex items-center justify-center mx-auto text-primary border border-blue-100/30 dark:border-blue-900/40">
          <HelpCircle className="h-8 w-8 text-primary" />
        </div>
        
        <div className="text-center space-y-2">
          <h2 className="text-xl font-extrabold text-slate-900 dark:text-white font-sans">IELTS Grammar Drills</h2>
          <p className="text-xs text-slate-900 dark:text-slate-100 leading-relaxed max-w-sm mx-auto">
            Choose a tense or grammar topic to practice. Every drill contains three question types designed to target common IELTS mistakes.
          </p>
        </div>

        <div className="space-y-4">
          <div className="space-y-1 text-left">
            <label className="text-[10px] font-bold text-slate-900 dark:text-slate-200 uppercase tracking-wider">
              Select Grammar Topic
            </label>
            <select
              value={activeTopic?.id || ''}
              onChange={(e) => {
                const topic = topics.find(t => t.id === e.target.value);
                setActiveTopic(topic || null);
              }}
              className="w-full px-3.5 py-2.5 text-xs border border-slate-200 dark:border-slate-800 rounded-xl bg-slate-50/50 dark:bg-slate-905 focus:ring-1 focus:ring-primary focus:border-primary focus:outline-none text-slate-900 dark:text-white font-semibold"
            >
              <option value="" disabled>-- Select a topic --</option>
              {topics.map((item) => (
                <option key={item.id} value={item.id}>
                  {stripMarkdown(item.topic)} ({getDifficultyLabel(item.difficulty)})
                </option>
              ))}
            </select>
          </div>

          {activeTopic && (
            <div className="bg-slate-50 dark:bg-slate-950/45 rounded-xl p-4 text-left space-y-2.5 text-[11px] text-slate-905 dark:text-slate-100 border border-slate-100 dark:border-slate-800">
              <div className="flex items-center justify-between border-b border-slate-150 dark:border-slate-800 pb-2">
                <span className="font-bold text-slate-900 dark:text-white">Topic Highlights</span>
                <span className="font-semibold text-primary dark:text-blue-400">
                  {getDifficultyLabel(activeTopic.difficulty)}
                </span>
              </div>
              <p className="italic text-slate-900 dark:text-slate-100">
                "{stripMarkdown(activeTopic.ruleSummary)}"
              </p>
              <div className="flex items-center space-x-2 pt-1">
                <Award className="h-4 w-4 text-primary shrink-0" />
                <span className="font-bold">3 Practice Questions (MCQ, Fill in blank, Error Check)</span>
              </div>
            </div>
          )}

          <Button
            onClick={handleStartPractice}
            disabled={!activeTopic}
            className="w-full bg-primary hover:bg-primary/95 text-white font-bold py-3 rounded-xl shadow-sm text-xs transition-transform hover:scale-[1.015]"
          >
            Start Practice Drill
          </Button>
        </div>
      </div>
    );
  }

  // 2. Completed results screen
  if (completed && activeTopic && activeTopic.practiceQuestions) {
    const accuracy = Math.round((score / activeTopic.practiceQuestions.length) * 100);

    return (
      <div className="max-w-xl mx-auto bg-white dark:bg-slate-900 border border-slate-200/85 dark:border-slate-800/80 rounded-2xl p-6 sm:p-8 shadow-premium space-y-6">
        <div className="text-center space-y-2">
          <div className="relative mx-auto h-20 w-20 flex items-center justify-center rounded-full bg-emerald-50 dark:bg-emerald-900/20 text-emerald-500 border border-emerald-100 dark:border-emerald-900/50">
            <Trophy className="h-10 w-10 animate-bounce" />
          </div>

          <div className="space-y-1">
            <h2 className="text-xl font-extrabold text-slate-900 dark:text-white font-sans">Practice Finished!</h2>
            <p className="text-xs text-slate-900 dark:text-slate-100">
              Results logged to your profile for topic: <span className="font-bold">{stripMarkdown(activeTopic.topic)}</span>
            </p>
          </div>
        </div>

        {/* Score blocks */}
        <div className="grid grid-cols-2 gap-3 pt-2">
          <div className="bg-slate-50 dark:bg-slate-950/30 p-3.5 rounded-xl border border-slate-100 dark:border-slate-800 text-center text-slate-900 dark:text-white">
            <span className="text-[10px] font-bold text-slate-900 dark:text-slate-200 uppercase tracking-wider block">Completed Score</span>
            <span className="text-xl font-extrabold text-slate-900 dark:text-white font-sans mt-1 block">
              {score} / {activeTopic.practiceQuestions.length}
            </span>
          </div>
          <div className="bg-slate-50 dark:bg-slate-950/30 p-3.5 rounded-xl border border-slate-100 dark:border-slate-800 text-center text-slate-900 dark:text-white">
            <span className="text-[10px] font-bold text-slate-900 dark:text-slate-200 uppercase tracking-wider block">Accuracy</span>
            <span className={`text-xl font-extrabold font-sans mt-1 block ${accuracy >= 70 ? 'text-emerald-600 dark:text-emerald-400' : 'text-amber-605 dark:text-amber-400'}`}>
              {accuracy}%
            </span>
          </div>
        </div>

        {/* Question-by-question review */}
        <div className="space-y-3 pt-2 text-left">
          <h3 className="text-xs font-bold text-slate-900 dark:text-white uppercase tracking-wider">
            Review Questions
          </h3>
          <div className="space-y-3">
            {activeTopic.practiceQuestions.map((q, idx) => {
              const review = userAnswers.find(ua => ua.questionId === q.id);
              return (
                <div key={idx} className="bg-slate-50/55 dark:bg-slate-950/40 p-4 border border-slate-150 dark:border-slate-850 rounded-xl space-y-2 text-xs text-slate-900 dark:text-white">
                  <div className="flex items-center justify-between border-b border-slate-200/50 dark:border-slate-800/50 pb-1.5">
                    <span className="bg-blue-50 text-primary dark:bg-blue-905/40 dark:text-blue-300 px-2 py-0.5 rounded text-[9px] font-bold uppercase">
                      {q.type === 'MCQ' ? 'Multiple Choice' : q.type === 'FILL_IN_BLANK' ? 'Fill In The Blank' : 'Error Check'}
                    </span>
                    <span className={`font-bold text-[10px] flex items-center space-x-1 ${review?.isCorrect ? 'text-emerald-600 dark:text-emerald-400' : 'text-red-500'}`}>
                      {review?.isCorrect ? (
                        <>
                          <CheckCircle className="h-3 w-3 shrink-0" />
                          <span>Correct</span>
                        </>
                      ) : (
                        <>
                          <XCircle className="h-3 w-3 shrink-0" />
                          <span>Incorrect</span>
                        </>
                      )}
                    </span>
                  </div>

                  <p className="font-bold text-slate-900 dark:text-white leading-normal pt-1">
                    {stripMarkdown(q.prompt)}
                  </p>

                  <div className="space-y-1 bg-white dark:bg-slate-900/60 p-2.5 rounded-lg border border-slate-100 dark:border-slate-800 mt-2 font-medium">
                    <div className="text-slate-905 dark:text-slate-100">
                      Your answer: <span className="font-bold">{stripMarkdown(review?.userAnswer || '(Empty)')}</span>
                    </div>
                    {!review?.isCorrect && (
                      <div className="text-emerald-805 dark:text-emerald-400">
                        Correct answer: <span className="font-bold">{stripMarkdown(q.correctAnswer)}</span>
                      </div>
                    )}
                  </div>

                  {q.explanation && (
                    <div className="bg-blue-50/30 dark:bg-blue-950/10 p-2 rounded text-[10px] leading-relaxed text-slate-900 dark:text-slate-100 flex items-start space-x-1.5">
                      <Lightbulb className="h-3.5 w-3.5 text-primary shrink-0 mt-0.5" />
                      <span>{stripMarkdown(q.explanation)}</span>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        <div className="flex space-x-3 pt-2">
          <Button
            onClick={handleExit}
            variant="outline"
            className="flex-1 text-xs h-11 border-slate-200 text-slate-900 hover:bg-slate-100 dark:border-slate-800 dark:text-white dark:hover:bg-slate-800 rounded-xl"
          >
            Change Topic
          </Button>
          <Button
            onClick={handleRetake}
            className="flex-1 bg-primary hover:bg-primary/95 text-white text-xs h-11 rounded-xl shadow-sm"
          >
            <RotateCcw className="h-3.5 w-3.5 mr-2" />
            <span>Retake Practice</span>
          </Button>
        </div>
      </div>
    );
  }

  // 3. Practice Runner UI
  const questionsList = activeTopic?.practiceQuestions || [];
  const currentQuestion = questionsList[currentIndex];

  const handleTextInputSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!fillInText.trim()) return;
    handleAnswerSubmit(fillInText);
  };

  return (
    <div className="max-w-xl mx-auto space-y-6">
      {/* Top Progress Bar */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200/85 dark:border-slate-800/80 rounded-xl p-4 flex items-center justify-between text-xs shadow-sm">
        <div className="flex items-center space-x-2 font-bold text-slate-900 dark:text-white">
          <Award className="h-4 w-4 text-primary" />
          <span>Question <span className="font-bold">{currentIndex + 1}</span> of <span className="font-bold">{questionsList.length}</span></span>
        </div>
        <div className="w-24 bg-slate-100 dark:bg-slate-800 h-2 rounded-full overflow-hidden">
          <div 
            className="h-full bg-primary transition-all duration-300" 
            style={{ width: `${((currentIndex + 1) / questionsList.length) * 100}%` }}
          />
        </div>
        <div className="font-bold text-slate-900 dark:text-white flex items-center space-x-1">
          <Trophy className="h-3.5 w-3.5 text-primary" />
          <span>Score: {score}</span>
        </div>
      </div>

      {/* Main Question Card */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200/85 dark:border-slate-800/80 rounded-2xl p-5 sm:p-6 shadow-sm space-y-5">
        <div className="flex items-center justify-between">
          <span className="bg-blue-50 border border-blue-100 text-primary dark:bg-blue-900/20 dark:text-blue-400 dark:border-blue-900/50 px-2.5 py-0.5 rounded-full text-[9px] font-bold uppercase tracking-wider">
            {currentQuestion.type === 'MCQ' ? 'Multiple Choice' : currentQuestion.type === 'FILL_IN_BLANK' ? 'Fill In The Blank' : 'Error Identification'}
          </span>
          <button
            onClick={handleExit}
            className="text-[10px] font-bold text-slate-900 dark:text-white hover:underline uppercase"
          >
            Exit Drill
          </button>
        </div>

        {/* Prompt */}
        <h3 className="text-sm font-extrabold text-slate-900 dark:text-white leading-relaxed font-sans pt-1">
          {stripMarkdown(currentQuestion.prompt)}
        </h3>

        {/* Inputs depending on question type */}
        <div className="pt-2">
          {/* A. MULTIPLE CHOICE */}
          {currentQuestion.type === 'MCQ' && currentQuestion.options && (
            <div className="space-y-2.5">
              {currentQuestion.options.map((option, index) => {
                const isSelected = selectedAnswer === option;
                const isCorrect = option === currentQuestion.correctAnswer;
                
                let btnClass = "w-full text-left p-3.5 rounded-xl border text-xs font-semibold transition-all duration-200 flex items-center justify-between ";
                
                if (!isAnswered) {
                  btnClass += "border-slate-200 bg-slate-50/50 text-slate-905 hover:border-primary/40 hover:bg-slate-100/50 dark:border-slate-800 dark:bg-slate-900 dark:text-white dark:hover:bg-slate-800";
                } else {
                  if (isCorrect) {
                    btnClass += "border-emerald-500 bg-emerald-50/70 text-emerald-900 dark:bg-emerald-900/20 dark:text-emerald-450 dark:border-emerald-850";
                  } else if (isSelected) {
                    btnClass += "border-red-500 bg-red-50/70 text-red-900 dark:bg-red-900/20 dark:text-red-400 dark:border-red-800";
                  } else {
                    btnClass += "border-slate-200 bg-slate-50/30 text-slate-900 dark:border-slate-800 dark:bg-slate-900/40 dark:text-slate-200";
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
          )}

          {/* B. FILL IN THE BLANK */}
          {currentQuestion.type === 'FILL_IN_BLANK' && (
            <div className="space-y-4">
              {!isAnswered ? (
                <form onSubmit={handleTextInputSubmit} className="flex gap-2">
                  <input
                    type="text"
                    placeholder="Type the correct word..."
                    value={fillInText}
                    onChange={(e) => setFillInText(e.target.value)}
                    className="flex-1 px-4 py-2.5 text-xs border border-slate-200 dark:border-slate-800 rounded-xl bg-slate-50/50 dark:bg-slate-905 focus:ring-1 focus:ring-primary focus:border-primary focus:outline-none text-slate-900 dark:text-white font-medium"
                    required
                  />
                  <Button
                    type="submit"
                    className="bg-primary hover:bg-primary/95 text-white text-xs font-bold px-5 rounded-xl shadow-sm"
                  >
                    Submit
                  </Button>
                </form>
              ) : (
                <div className="space-y-2.5">
                  <div className={`p-4 rounded-xl border flex items-center justify-between text-xs font-bold ${
                    selectedAnswer?.trim().toLowerCase() === currentQuestion.correctAnswer.trim().toLowerCase()
                      ? 'border-emerald-500 bg-emerald-50/70 text-emerald-900 dark:bg-emerald-900/20 dark:text-emerald-400 dark:border-emerald-800'
                      : 'border-red-500 bg-red-50/70 text-red-900 dark:bg-red-900/20 dark:text-red-400 dark:border-red-800'
                  }`}>
                    <div>
                      <span className="block text-[8px] uppercase tracking-wider text-slate-900 dark:text-slate-200 mb-0.5">Your Inputted Answer</span>
                      <span>{stripMarkdown(selectedAnswer)}</span>
                    </div>
                    {selectedAnswer?.trim().toLowerCase() === currentQuestion.correctAnswer.trim().toLowerCase() ? (
                      <CheckCircle className="h-5 w-5 text-emerald-600" />
                    ) : (
                      <XCircle className="h-5 w-5 text-red-500" />
                    )}
                  </div>

                  {selectedAnswer?.trim().toLowerCase() !== currentQuestion.correctAnswer.trim().toLowerCase() && (
                    <div className="p-4 rounded-xl border border-emerald-500 bg-emerald-50/70 text-emerald-900 dark:bg-emerald-900/20 dark:text-emerald-400 dark:border-emerald-800 text-xs font-bold">
                      <span className="block text-[8px] uppercase tracking-wider text-slate-900 dark:text-slate-200 mb-0.5">Expected Correct Answer</span>
                      <span>{stripMarkdown(currentQuestion.correctAnswer)}</span>
                    </div>
                  )}
                </div>
              )}
            </div>
          )}

          {/* C. ERROR IDENTIFICATION */}
          {currentQuestion.type === 'ERROR_IDENTIFICATION' && currentQuestion.options && (
            <div className="space-y-2">
              <p className="text-[10px] text-slate-900 dark:text-slate-200 font-bold mb-2 uppercase tracking-wide">
                Select the word or phrase containing the error:
              </p>
              <div className="grid gap-2 sm:grid-cols-2">
                {currentQuestion.options.map((option, index) => {
                  const isSelected = selectedAnswer === option;
                  const isCorrect = option === currentQuestion.correctAnswer;
                  
                  let btnClass = "w-full text-left p-3.5 rounded-xl border text-xs font-bold transition-all duration-200 flex items-center justify-between ";
                  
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
                      <span>"{stripMarkdown(option)}"</span>
                      {isAnswered && isCorrect && <CheckCircle className="h-4 w-4 text-emerald-600 shrink-0 ml-2" />}
                      {isAnswered && isSelected && !isCorrect && <XCircle className="h-4 w-4 text-red-500 shrink-0 ml-2" />}
                    </button>
                  );
                })}
              </div>
            </div>
          )}
        </div>

        {/* Answer feedback containing related rule and description */}
        <AnimatePresence>
          {isAnswered && activeTopic && (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="space-y-4 pt-3 border-t border-slate-100 dark:border-slate-800"
            >
              {/* Highlight Feedback block */}
              <div className="rounded-xl bg-blue-50/50 dark:bg-blue-950/20 border border-blue-100/30 p-4 space-y-3 text-xs leading-relaxed text-slate-905 dark:text-slate-100 text-left">
                {/* Result Message */}
                <div className="flex items-center space-x-1.5 font-extrabold text-[13px]">
                  {userAnswers[currentIndex]?.isCorrect ? (
                    <div className="text-emerald-600 dark:text-emerald-400 flex items-center space-x-1">
                      <CheckCircle className="h-4 w-4 shrink-0" />
                      <span>Correct answer! Excellent work.</span>
                    </div>
                  ) : (
                    <div className="text-red-600 dark:text-red-400 flex items-center space-x-1">
                      <AlertCircle className="h-4 w-4 shrink-0" />
                      <span>Incorrect sentence choice.</span>
                    </div>
                  )}
                </div>

                {/* Explanation */}
                <div className="space-y-1">
                  <span className="font-extrabold text-primary dark:text-blue-400 block uppercase tracking-wide text-[9px]">Explanation</span>
                  <p className="font-medium text-slate-900 dark:text-white">
                    {stripMarkdown(currentQuestion.explanation)}
                  </p>
                </div>

                {/* Related Rule (Formula and rule details) */}
                <div className="border-t border-slate-200/50 dark:border-slate-800/50 pt-2 space-y-1">
                  <span className="font-extrabold text-primary dark:text-blue-400 block uppercase tracking-wide text-[9px]">Related Grammatical Rule</span>
                  <div className="font-medium text-slate-900 dark:text-white space-y-1">
                    <p><span className="font-bold">Topic:</span> {stripMarkdown(activeTopic.topic)}</p>
                    <p><span className="font-bold">Structure:</span> <code className="font-mono bg-slate-100 dark:bg-slate-950 px-1 py-0.5 rounded text-[10px] text-slate-900 dark:text-white font-bold">{stripMarkdown(activeTopic.formula)}</code></p>
                    <p><span className="font-bold">IELTS Context:</span> {stripMarkdown(activeTopic.ieltsExample)}</p>
                  </div>
                </div>
              </div>

              {/* Action Button */}
              <div className="flex justify-end">
                <Button
                  onClick={handleNextQuestion}
                  className="bg-primary hover:bg-primary/95 text-white font-bold px-5 py-2.5 rounded-xl shadow-sm text-xs flex items-center space-x-1.5"
                >
                  <span>{currentIndex < questionsList.length - 1 ? 'Next Question' : 'Finish Drill'}</span>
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
