// src/features/grammar/components/GrammarProgressTrack.tsx
import React from 'react';
import { useGrammarStore } from '../../../store/useGrammarStore';
import { 
  BookOpen, 
  HelpCircle, 
  TrendingUp, 
  CheckCircle2, 
  Calendar,
  Award
} from 'lucide-react';
import { Card } from '../../../components/ui/Card';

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

export const GrammarProgressTrack: React.FC = () => {
  const { topics, progress, practiceLogs, loading } = useGrammarStore();

  if (loading) {
    return (
      <div className="flex h-40 w-full items-center justify-center">
        <div className="flex flex-col items-center space-y-2">
          <div className="h-6 w-6 animate-spin rounded-full border-2 border-slate-200 border-t-primary" />
          <span className="text-xs font-semibold text-slate-900 dark:text-white">Loading grammar statistics...</span>
        </div>
      </div>
    );
  }

  // 1. Calculate KPI values
  const totalTopics = topics.length;
  const viewedCount = progress.filter((p) => p.viewed).length;
  
  const totalQuestionsAnswered = practiceLogs.reduce((sum, log) => sum + (log.totalQuestions || 0), 0);
  const totalScoreObtained = practiceLogs.reduce((sum, log) => sum + (log.score || 0), 0);
  
  const averageAccuracy = totalQuestionsAnswered > 0 
    ? Math.round((totalScoreObtained / totalQuestionsAnswered) * 100) 
    : 0;

  return (
    <div className="space-y-6">
      {/* 3 Metric Cards */}
      <div className="grid gap-4 sm:grid-cols-3">
        {/* KPI 1: Lessons Viewed */}
        <Card className="p-4 flex items-center space-x-3 bg-white dark:bg-slate-900 border-slate-200/80 dark:border-slate-800/80 shadow-sm">
          <div className="h-10 w-10 rounded-xl bg-blue-50 dark:bg-blue-900/40 text-primary dark:text-blue-400 flex items-center justify-center shrink-0">
            <BookOpen className="h-5 w-5" />
          </div>
          <div>
            <span className="text-[10px] font-bold text-slate-900 dark:text-slate-250 uppercase tracking-wider block">Lessons Viewed</span>
            <span className="text-lg font-extrabold text-slate-900 dark:text-white mt-0.5 block">
              {viewedCount} / {totalTopics}
            </span>
          </div>
        </Card>

        {/* KPI 2: Questions Answered */}
        <Card className="p-4 flex items-center space-x-3 bg-white dark:bg-slate-900 border-slate-200/80 dark:border-slate-800/80 shadow-sm">
          <div className="h-10 w-10 rounded-xl bg-purple-50 dark:bg-purple-900/40 text-purple-600 dark:text-purple-400 flex items-center justify-center shrink-0">
            <HelpCircle className="h-5 w-5" />
          </div>
          <div>
            <span className="text-[10px] font-bold text-slate-900 dark:text-slate-250 uppercase tracking-wider block">Questions Answered</span>
            <span className="text-lg font-extrabold text-slate-900 dark:text-white mt-0.5 block">
              {totalQuestionsAnswered}
            </span>
          </div>
        </Card>

        {/* KPI 3: Practice Accuracy */}
        <Card className="p-4 flex items-center space-x-3 bg-white dark:bg-slate-900 border-slate-200/80 dark:border-slate-800/80 shadow-sm">
          <div className="h-10 w-10 rounded-xl bg-emerald-50 dark:bg-emerald-900/40 text-emerald-600 dark:text-emerald-450 flex items-center justify-center shrink-0">
            <TrendingUp className="h-5 w-5" />
          </div>
          <div>
            <span className="text-[10px] font-bold text-slate-900 dark:text-slate-250 uppercase tracking-wider block">Practice Accuracy</span>
            <span className={`text-lg font-extrabold mt-0.5 block ${
              averageAccuracy >= 70 ? 'text-emerald-600 dark:text-emerald-400' : 'text-amber-605 dark:text-amber-400'
            }`}>
              {averageAccuracy}%
            </span>
          </div>
        </Card>
      </div>

      {/* Recent Practice Logs Panel */}
      <Card className="p-5 bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800/85 shadow-sm space-y-4">
        <h3 className="text-xs font-bold text-slate-900 dark:text-white uppercase tracking-wider flex items-center space-x-1.5">
          <Calendar className="h-4 w-4 text-primary" />
          <span>Recent Practice Logs</span>
        </h3>

        <div className="space-y-3">
          {practiceLogs.length === 0 ? (
            <div className="py-8 text-center text-slate-500 text-xs italic">
              No grammar practice sessions recorded yet. Start practicing to log progress!
            </div>
          ) : (
            practiceLogs.map((log) => {
              const matchingTopic = topics.find((t) => t.id === log.topicId);
              const topicName = matchingTopic ? matchingTopic.topic : 'Grammar Drill';
              const logDate = new Date(log.createdAt);

              return (
                <div 
                  key={log.id} 
                  className="flex items-center justify-between p-3 rounded-lg border border-slate-100 dark:border-slate-800 hover:bg-slate-50/50 dark:hover:bg-slate-950/20 text-xs"
                >
                  <div className="space-y-1 text-left">
                    <span className="font-extrabold text-slate-900 dark:text-white block">
                      {stripMarkdown(topicName)}
                    </span>
                    <span className="text-[10px] text-slate-500 dark:text-slate-400 block">
                      {logDate.toLocaleDateString(undefined, { 
                        year: 'numeric', 
                        month: 'short', 
                        day: 'numeric' 
                      })} at {logDate.toLocaleTimeString(undefined, { 
                        hour: '2-digit', 
                        minute: '2-digit' 
                      })}
                    </span>
                  </div>

                  <div className="flex items-center space-x-3">
                    <div className="text-right">
                      <span className="text-slate-900 dark:text-white font-bold block">
                        {log.score} / {log.totalQuestions} Correct
                      </span>
                    </div>

                    <span className={`inline-flex items-center space-x-1 border px-2 py-0.5 rounded-full text-[9px] font-bold ${
                      log.accuracy >= 70 
                        ? 'bg-emerald-50 border-emerald-105 text-emerald-800 dark:bg-emerald-900/20 dark:text-emerald-400 dark:border-emerald-900/30'
                        : 'bg-amber-50 border-amber-105 text-amber-800 dark:bg-amber-900/20 dark:text-amber-400 dark:border-amber-900/30'
                    }`}>
                      <CheckCircle2 className="h-3 w-3 shrink-0" />
                      <span>{log.accuracy}%</span>
                    </span>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </Card>

      {/* Grammar Advice Block */}
      <Card className="p-5 bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800/85 shadow-sm">
        <div className="rounded-lg bg-blue-50/50 dark:bg-blue-950/20 border border-blue-100/30 p-3 text-[11px] leading-relaxed text-slate-900 dark:text-slate-100 flex items-start space-x-2">
          <Award className="h-4.5 w-4.5 text-primary shrink-0 mt-0.5" />
          <span>
            💡 <span className="font-bold">Grammar Tip:</span> Reviewing incorrect answers immediately after completing a drill helps correct grammatical habits before they solidify. Aim for an overall practice accuracy of at least <span className="font-bold">80%</span> to ensure confidence in IELTS Academic Writing.
          </span>
        </div>
      </Card>
    </div>
  );
};
