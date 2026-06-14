// src/features/grammar/pages/GrammarPage.tsx
import React, { useEffect, useState } from 'react';
import { useGrammarStore } from '../../../store/useGrammarStore';
import { useAuthStore } from '../../../store/useAuthStore';
import { useDashboardStore } from '../../../store/useDashboardStore';
import { db, seedMockData } from '../../../config/db';
import { GrammarItem } from '../../../types';

// Components
import { ErrorBoundary } from '../components/ErrorBoundary';
import { GrammarLibrary } from '../components/GrammarLibrary';
import { GrammarPracticeView } from '../components/GrammarPracticeView';
import { GrammarProgressTrack } from '../components/GrammarProgressTrack';

import { 
  BookOpen, 
  HelpCircle, 
  TrendingUp, 
  Activity,
  Award,
  BookOpenCheck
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

export const GrammarPage: React.FC = () => {
  const { user } = useAuthStore();
  const { initializeTheme } = useDashboardStore();
  const {
    topics,
    progress,
    practiceLogs,
    loading,
    error,
    activeTab,
    fetchGrammarData,
    setActiveTab
  } = useGrammarStore();

  const [showDiagnostics, setShowDiagnostics] = useState(false);
  const [isReseeding, setIsReseeding] = useState(false);
  const [preselectedTopic, setPreselectedTopic] = useState<GrammarItem | null>(null);

  // Initialize theme and load user progress data
  useEffect(() => {
    initializeTheme();
    if (user) {
      fetchGrammarData(user.id);
    }
  }, [user, fetchGrammarData, initializeTheme]);

  const handleForceReseed = async () => {
    if (!user || isReseeding) return;
    try {
      setIsReseeding(true);
      console.log('[Developer Diagnostics] Force clearing and reseeding grammar database...');
      await db.grammar.clear();
      await db.grammarProgress.clear();
      await db.grammarPracticeLogs.clear();
      await seedMockData();
      await fetchGrammarData(user.id);
      setPreselectedTopic(null);
      alert('Grammar database reseeded successfully with 15 topics!');
    } catch (err) {
      console.error('[Developer Diagnostics] Error forcing reseed:', err);
      alert('Reseed failed. See console for logs.');
    } finally {
      setIsReseeding(false);
    }
  };

  const handleStartPractice = (topic: GrammarItem) => {
    setPreselectedTopic(topic);
    setActiveTab('practice');
  };

  const handleClearPreselected = () => {
    setPreselectedTopic(null);
  };

  const tabs = [
    { id: 'library', label: 'Grammar Library', icon: BookOpen },
    { id: 'practice', label: 'Practice Mode', icon: HelpCircle },
    { id: 'progress', label: 'Progress Track', icon: TrendingUp }
  ] as const;

  // Calculate overall stats for Diagnostics
  const totalTopics = topics.length;
  const completedCount = progress.filter(p => p.viewed).length;
  const logsCount = practiceLogs.length;

  const totalQuestionsAnswered = practiceLogs.reduce((sum, log) => sum + (log.totalQuestions || 0), 0);
  const totalScoreObtained = practiceLogs.reduce((sum, log) => sum + (log.score || 0), 0);
  const averageAccuracy = totalQuestionsAnswered > 0 
    ? Math.round((totalScoreObtained / totalQuestionsAnswered) * 100) 
    : 0;

  if (!loading && !error && (!topics || topics.length === 0)) {
    return (
      <ErrorBoundary>
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-10 text-center text-slate-900 dark:text-white space-y-3 max-w-md mx-auto mt-6">
          <BookOpen className="h-8 w-8 text-primary mx-auto animate-pulse" />
          <h3 className="font-bold text-sm text-slate-900 dark:text-white">Grammar Database Empty</h3>
          <p className="text-xs text-slate-900 dark:text-slate-200">There are no grammar lessons available in your database.</p>
          {user && (
            <div className="space-y-2 pt-2">
              <Button size="sm" onClick={() => fetchGrammarData(user.id)} className="w-full">
                Initialize Database
              </Button>
              <Button size="sm" variant="outline" onClick={handleForceReseed} disabled={isReseeding} className="w-full border-red-200 text-red-650 hover:bg-red-50 dark:border-red-900 dark:text-red-400">
                {isReseeding ? 'Reseeding...' : 'Force Reseed Database (15 Topics)'}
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
          <div className="space-y-1.5 text-white text-left">
            <span className="bg-blue-50/30 text-blue-100 px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider border border-white/10">
              Grammatical Resource
            </span>
            <h1 className="text-2xl font-extrabold tracking-tight font-sans text-white">IELTS Grammar Trainer</h1>
            <p className="text-xs text-blue-50/95 max-w-xl font-medium">
              Master English grammar structures essential for high-scoring IELTS essay cohesion and speech accuracy.
            </p>
          </div>
          
          <div className="flex flex-wrap items-center gap-2">
            <div className="bg-white/10 backdrop-blur-md rounded-xl p-3 border border-white/10 shrink-0 text-xs text-white">
              <div className="flex items-center space-x-2">
                <BookOpenCheck className="h-4 w-4 text-emerald-300" />
                <span className="font-semibold text-white">Lessons Completed: {completedCount} / {totalTopics}</span>
              </div>
            </div>

            {/* Dev Diagnostics Trigger */}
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
          <div className="bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-4 space-y-3 animate-fade-in text-slate-905 dark:text-white">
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
                  className="text-[10px] h-7 px-3 border-red-200 text-red-650 hover:bg-red-55 dark:border-red-900 dark:text-red-400 font-bold"
                >
                  {isReseeding ? 'Reseeding...' : 'Force Clear & Reseed Database'}
                </Button>
                <span className="text-[10px] text-slate-550 dark:text-slate-200 font-medium">Status: Active</span>
              </div>
            </div>
            <div className="grid grid-cols-4 gap-4 text-center">
              <div className="bg-white dark:bg-slate-950 p-3 rounded-lg border border-slate-150 dark:border-slate-850">
                <span className="text-[9px] font-bold text-slate-900 dark:text-slate-200 uppercase block">Grammar Topics</span>
                <span className="text-lg font-extrabold text-slate-900 dark:text-white mt-0.5 block">{totalTopics}</span>
              </div>
              <div className="bg-white dark:bg-slate-950 p-3 rounded-lg border border-slate-150 dark:border-slate-850">
                <span className="text-[9px] font-bold text-slate-900 dark:text-slate-200 uppercase block">Completed Lessons</span>
                <span className="text-lg font-extrabold text-slate-900 dark:text-white mt-0.5 block">{completedCount}</span>
              </div>
              <div className="bg-white dark:bg-slate-950 p-3 rounded-lg border border-slate-150 dark:border-slate-850">
                <span className="text-[9px] font-bold text-slate-900 dark:text-slate-200 uppercase block">Practice Logs</span>
                <span className="text-lg font-extrabold text-slate-900 dark:text-white mt-0.5 block">{logsCount}</span>
              </div>
              <div className="bg-white dark:bg-slate-950 p-3 rounded-lg border border-slate-150 dark:border-slate-850">
                <span className="text-[9px] font-bold text-slate-900 dark:text-slate-200 uppercase block">Avg Accuracy</span>
                <span className="text-lg font-extrabold text-slate-900 dark:text-white mt-0.5 block">{averageAccuracy}%</span>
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
                  if (tab.id !== 'practice') {
                    setPreselectedTopic(null); // Clear context if changing tabs
                  }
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
              <span className="text-xs font-semibold text-slate-900 dark:text-white">Loading grammar data...</span>
            </div>
          </div>
        ) : error ? (
          <div className="p-6 text-center bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl max-w-md mx-auto space-y-4">
            <p className="text-xs text-red-605 dark:text-red-400 font-semibold">
              {stripMarkdown(error)}
            </p>
            <Button size="sm" onClick={() => user && fetchGrammarData(user.id)}>Retry Load</Button>
          </div>
        ) : (
          <div className="space-y-6">
            {activeTab === 'library' && (
              <GrammarLibrary onStartPractice={handleStartPractice} />
            )}

            {activeTab === 'practice' && (
              <GrammarPracticeView 
                preselectedTopic={preselectedTopic} 
                onClearPreselected={handleClearPreselected} 
              />
            )}

            {activeTab === 'progress' && (
              <GrammarProgressTrack />
            )}
          </div>
        )}
      </div>
    </ErrorBoundary>
  );
};

export default GrammarPage;
