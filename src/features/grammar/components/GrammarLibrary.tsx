// src/features/grammar/components/GrammarLibrary.tsx
import React, { useState } from 'react';
import { useGrammarStore } from '../../../store/useGrammarStore';
import { useAuthStore } from '../../../store/useAuthStore';
import { GrammarItem } from '../../../types';
import { 
  Search, 
  Filter, 
  RotateCcw, 
  BookOpen, 
  ChevronRight, 
  Sparkles, 
  Award,
  AlertTriangle,
  CheckCircle2,
  XCircle,
  Play
} from 'lucide-react';
import { Card } from '../../../components/ui/Card';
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

interface GrammarLibraryProps {
  onStartPractice: (topic: GrammarItem) => void;
}

export const GrammarLibrary: React.FC<GrammarLibraryProps> = ({ onStartPractice }) => {
  const { user } = useAuthStore();
  const {
    topics,
    progress,
    searchQuery,
    selectedDifficulty,
    setSearchQuery,
    setSelectedDifficulty,
    viewTopic
  } = useGrammarStore();

  const [selectedTopic, setSelectedTopic] = useState<GrammarItem | null>(null);

  // Check if topic is completed (viewed)
  const isViewed = (topicId: string) => {
    return progress.some(p => p.topicId === topicId && p.viewed);
  };

  const handleSelectTopic = (topic: GrammarItem) => {
    setSelectedTopic(topic);
    if (user) {
      viewTopic(user.id, topic.id);
    }
  };

  const handleResetFilters = () => {
    setSearchQuery('');
    setSelectedDifficulty('ALL');
  };

  // Filter topics
  const filteredTopics = topics.filter((item) => {
    const matchesSearch = 
      item.topic.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.ruleSummary.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.detailedExplanation.toLowerCase().includes(searchQuery.toLowerCase());

    const matchesDifficulty =
      selectedDifficulty === 'ALL' || item.difficulty === selectedDifficulty;

    return matchesSearch && matchesDifficulty;
  });

  const getDifficultyBadge = (difficulty: string) => {
    switch (difficulty) {
      case 'BEGINNER':
        return (
          <span className="bg-emerald-50 dark:bg-emerald-950/35 border border-emerald-200 dark:border-emerald-900 text-emerald-850 dark:text-emerald-350 px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider">
            Beginner
          </span>
        );
      case 'INTERMEDIATE':
        return (
          <span className="bg-blue-50 dark:bg-blue-950/35 border border-blue-200 dark:border-blue-900 text-blue-850 dark:text-blue-350 px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider">
            Intermediate
          </span>
        );
      case 'ADVANCED':
        return (
          <span className="bg-purple-50 dark:bg-purple-950/35 border border-purple-200 dark:border-purple-900 text-purple-850 dark:text-purple-350 px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider">
            Advanced
          </span>
        );
      default:
        return null;
    }
  };

  return (
    <div className="space-y-6">
      {/* Search & Filters */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200/85 dark:border-slate-800/80 rounded-xl p-4 sm:p-5 shadow-sm space-y-4">
        <div className="flex items-center justify-between pb-1 border-b border-slate-100 dark:border-slate-800">
          <h3 className="text-sm font-bold text-slate-900 dark:text-white flex items-center space-x-2">
            <Filter className="h-4 w-4 text-primary" />
            <span>Search & Filters</span>
          </h3>
          <button
            onClick={handleResetFilters}
            className="text-xs font-semibold text-primary dark:text-blue-400 hover:text-primary-hover flex items-center space-x-1 transition-colors"
          >
            <RotateCcw className="h-3 w-3" />
            <span>Reset Filters</span>
          </button>
        </div>

        <div className="grid gap-3 sm:grid-cols-2">
          {/* Keyword Search */}
          <div className="relative">
            <span className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
              <Search className="h-4 w-4 text-slate-900 dark:text-white" />
            </span>
            <input
              type="text"
              placeholder="Search grammar topic or rules..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-9 pr-4 py-2 text-xs border border-slate-200 dark:border-slate-800 rounded-lg bg-slate-50/50 dark:bg-slate-905 focus:ring-1 focus:ring-primary focus:border-primary dark:focus:ring-blue-500 focus:outline-none text-slate-900 dark:text-white placeholder-slate-500 dark:placeholder-slate-400 font-medium"
            />
          </div>

          {/* Difficulty Filter */}
          <div className="relative">
            <span className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
              <Award className="h-4 w-4 text-slate-900 dark:text-white" />
            </span>
            <select
              value={selectedDifficulty}
              onChange={(e) => setSelectedDifficulty(e.target.value as any)}
              className="w-full pl-9 pr-4 py-2 text-xs border border-slate-200 dark:border-slate-800 rounded-lg bg-slate-50/50 dark:bg-slate-905 focus:ring-1 focus:ring-primary focus:border-primary focus:outline-none text-slate-900 dark:text-white font-medium"
            >
              <option value="ALL">All Difficulty Levels</option>
              <option value="BEGINNER">Beginner</option>
              <option value="INTERMEDIATE">Intermediate</option>
              <option value="ADVANCED">Advanced</option>
            </select>
          </div>
        </div>
      </div>

      {/* Library Grid */}
      <div className="grid gap-6 md:grid-cols-3">
        {/* Topics Column */}
        <div className="md:col-span-2 space-y-3">
          <div className="flex items-center justify-between text-xs font-bold text-slate-900 dark:text-white px-1">
            <span>{filteredTopics.length} topics found</span>
            <span>Click any topic to learn rules</span>
          </div>

          {filteredTopics.length === 0 ? (
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-10 text-center text-slate-900 dark:text-white space-y-2">
              <Search className="h-8 w-8 text-primary mx-auto animate-pulse" />
              <p className="text-xs">No grammar topics match your filters.</p>
            </div>
          ) : (
            <div className="grid gap-3 sm:grid-cols-2">
              {filteredTopics.map((topicItem) => {
                const completed = isViewed(topicItem.id);
                const isSelected = selectedTopic?.id === topicItem.id;
                return (
                  <div
                    key={topicItem.id}
                    onClick={() => handleSelectTopic(topicItem)}
                    className={`p-4 border rounded-xl bg-white dark:bg-slate-900 flex flex-col justify-between cursor-pointer hover:shadow-sm transition-all duration-200 ${
                      isSelected
                        ? 'border-primary/50 ring-1 ring-primary/20 dark:border-blue-500/40 dark:ring-blue-900/20'
                        : 'border-slate-200/80 dark:border-slate-800/80 hover:border-slate-300/80 dark:hover:border-slate-700/80'
                    }`}
                  >
                    <div className="space-y-2">
                      <div className="flex items-center justify-between gap-2">
                        <h3 className="font-extrabold text-sm text-slate-900 dark:text-white font-sans leading-none">
                          {stripMarkdown(topicItem.topic)}
                        </h3>
                        {getDifficultyBadge(topicItem.difficulty)}
                      </div>
                      
                      <p className="text-xs text-slate-900 dark:text-slate-200 line-clamp-2 leading-relaxed">
                        {stripMarkdown(topicItem.ruleSummary)}
                      </p>
                    </div>

                    <div className="mt-4 flex items-center justify-between border-t border-slate-100 dark:border-slate-800/60 pt-2.5">
                      {completed ? (
                        <span className="text-[10px] font-bold text-emerald-600 dark:text-emerald-400 flex items-center space-x-1">
                          <CheckCircle2 className="h-3.5 w-3.5" />
                          <span>Viewed Lesson</span>
                        </span>
                      ) : (
                        <span className="text-[10px] font-bold text-slate-500 dark:text-slate-400">
                          Unread
                        </span>
                      )}
                      <span className="text-[10px] font-bold text-primary dark:text-blue-400 flex items-center">
                        <span>Learn</span>
                        <ChevronRight className="h-3 w-3 ml-0.5" />
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Details Inspector Panel */}
        <div className="md:col-span-1">
          {selectedTopic ? (
            <Card className="p-5 border border-slate-200/90 dark:border-slate-800/80 bg-white dark:bg-slate-900 shadow-sm sticky top-6 space-y-4 max-h-[85vh] overflow-y-auto">
              {/* Header */}
              <div className="flex items-start justify-between border-b border-slate-100 dark:border-slate-850 pb-3">
                <div className="space-y-1">
                  <h2 className="text-xl font-extrabold text-slate-900 dark:text-white font-sans leading-none">
                    {stripMarkdown(selectedTopic.topic)}
                  </h2>
                  <div className="pt-1.5 flex items-center space-x-2">
                    {getDifficultyBadge(selectedTopic.difficulty)}
                    <span className="text-[10px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                      IELTS Target Tense
                    </span>
                  </div>
                </div>
              </div>

              {/* Detail Content in Visually Separated Cards */}
              <div className="space-y-4 text-xs text-slate-900 dark:text-slate-100 leading-relaxed">
                
                {/* Rule Summary */}
                <div className="space-y-1">
                  <span className="font-extrabold text-primary dark:text-blue-400 uppercase tracking-wide text-[9px]">Rule Summary</span>
                  <div className="bg-indigo-50/50 dark:bg-indigo-950/20 p-3 border border-indigo-100/50 dark:border-indigo-900/30 rounded-lg text-slate-900 dark:text-slate-100 font-medium">
                    {stripMarkdown(selectedTopic.ruleSummary)}
                  </div>
                </div>

                {/* Structure Formula */}
                <div className="space-y-1">
                  <span className="font-extrabold text-primary dark:text-blue-400 uppercase tracking-wide text-[9px]">Structure Formula</span>
                  <div className="bg-slate-900 text-white dark:bg-slate-950 p-3 rounded-lg border border-slate-800 font-mono text-center text-xs font-bold leading-normal">
                    {stripMarkdown(selectedTopic.formula)}
                  </div>
                </div>

                {/* Detailed Explanation */}
                <div className="space-y-1">
                  <span className="font-extrabold text-primary dark:text-blue-400 uppercase tracking-wide text-[9px]">Detailed Explanation</span>
                  <p className="bg-slate-50 dark:bg-slate-950 p-3 border border-slate-100 dark:border-slate-900 rounded-lg text-slate-900 dark:text-slate-100 font-medium">
                    {stripMarkdown(selectedTopic.detailedExplanation)}
                  </p>
                </div>

                {/* IELTS Example */}
                <div className="space-y-1">
                  <span className="font-extrabold text-primary dark:text-blue-400 uppercase tracking-wide text-[9px]">IELTS Academic Example</span>
                  <div className="bg-blue-50/50 dark:bg-blue-950/20 p-3 border border-blue-100/50 dark:border-blue-900/30 rounded-lg text-slate-900 dark:text-slate-105 font-medium">
                    <p className="italic font-semibold">"{stripMarkdown(selectedTopic.ieltsExample)}"</p>
                  </div>
                </div>

                {/* Common Mistakes */}
                {selectedTopic.commonErrors && selectedTopic.commonErrors.length > 0 && (
                  <div className="space-y-1">
                    <span className="font-extrabold text-red-600 dark:text-red-400 uppercase tracking-wide text-[9px] flex items-center">
                      <AlertTriangle className="h-3 w-3 mr-1" />
                      <span>Common Mistakes</span>
                    </span>
                    <div className="bg-red-50/50 dark:bg-red-950/20 p-3 border border-red-100/40 dark:border-red-900/30 rounded-lg text-slate-900 dark:text-slate-100 font-medium space-y-1.5">
                      {selectedTopic.commonErrors.map((error, idx) => (
                        <p key={idx} className="text-slate-905 dark:text-slate-100 pl-3 relative before:content-['•'] before:absolute before:left-0 before:text-red-500">
                          {stripMarkdown(error)}
                        </p>
                      ))}
                    </div>
                  </div>
                )}

                {/* Correct vs Incorrect Examples */}
                {selectedTopic.examples && selectedTopic.examples.length > 0 && (
                  <div className="space-y-2 pt-1">
                    <span className="font-extrabold text-primary dark:text-blue-400 uppercase tracking-wide text-[9px]">Sentence Contrast Comparisons</span>
                    {selectedTopic.examples.map((ex, idx) => (
                      <div key={idx} className="space-y-2 border border-slate-150 dark:border-slate-850 rounded-lg p-3">
                        <div className="flex items-start space-x-2 text-red-650 dark:text-red-400 bg-red-50/30 dark:bg-red-950/10 p-2 rounded border border-red-100/20 dark:border-red-900/20">
                          <XCircle className="h-4 w-4 shrink-0 mt-0.5" />
                          <div className="font-medium">
                            <span className="font-extrabold block text-[8px] uppercase tracking-wider">Incorrect</span>
                            <span>{stripMarkdown(ex.incorrect)}</span>
                          </div>
                        </div>

                        <div className="flex items-start space-x-2 text-emerald-700 dark:text-emerald-400 bg-emerald-50/30 dark:bg-emerald-950/10 p-2 rounded border border-emerald-100/20 dark:border-emerald-900/20">
                          <CheckCircle2 className="h-4 w-4 shrink-0 mt-0.5" />
                          <div className="font-medium">
                            <span className="font-extrabold block text-[8px] uppercase tracking-wider">Correct</span>
                            <span>{stripMarkdown(ex.correct)}</span>
                          </div>
                        </div>

                        <p className="text-[10px] pl-1 font-semibold text-slate-900 dark:text-slate-205">
                          {stripMarkdown(ex.explanation)}
                        </p>
                      </div>
                    ))}
                  </div>
                )}

                {/* Practice Shortcut Button */}
                <div className="pt-2">
                  <Button
                    onClick={() => onStartPractice(selectedTopic)}
                    className="w-full bg-primary hover:bg-primary/95 text-white flex items-center justify-center space-x-2 font-bold py-2.5"
                  >
                    <Play className="h-4 w-4 fill-white" />
                    <span>Practice This Topic</span>
                  </Button>
                </div>

              </div>
            </Card>
          ) : (
            <div className="h-60 rounded-2xl border border-dashed border-slate-200 dark:border-slate-800 flex flex-col items-center justify-center text-slate-900 dark:text-white text-center p-6 space-y-2.5">
              <Sparkles className="h-8 w-8 stroke-1 text-primary animate-pulse" />
              <div>
                <h4 className="font-bold text-xs">Grammar Details Panel</h4>
                <p className="text-[10px] text-slate-900 dark:text-slate-100 max-w-xs mt-1">
                  Select any grammar topic from the library to view detailed explanations, formulas, correct vs. incorrect examples, and common IELTS mistakes.
                </p>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
