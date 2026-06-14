// src/features/dashboard/components/ActivityTimeline.tsx
import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ActivityLog } from '../../../types';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '../../../components/ui/Card';
import { Compass, BookOpen, Flame, Library } from 'lucide-react';
import { cn } from '../../../lib/utils';

interface ActivityTimelineProps {
  activities: ActivityLog[];
}

export const ActivityTimeline: React.FC<ActivityTimelineProps> = ({ activities }) => {
  const [filter, setFilter] = useState<'ALL' | 'PRACTICE' | 'VOCAB' | 'GRAMMAR'>('ALL');

  const filteredLogs = activities.filter(log => {
    if (filter === 'ALL') return true;
    return log.type === filter;
  });

  const getLogIcon = (type: string) => {
    switch (type) {
      case 'VOCAB':
        return <Library className="h-4 w-4 text-emerald-700 dark:text-emerald-400" />;
      case 'GRAMMAR':
        return <BookOpen className="h-4 w-4 text-purple-700 dark:text-purple-400" />;
      case 'PRACTICE':
      default:
        return <Compass className="h-4 w-4 text-primary dark:text-blue-400" />;
    }
  };

  const getBadgeColor = (type: string) => {
    switch (type) {
      case 'VOCAB':
        return 'bg-emerald-50 text-emerald-700 border-emerald-100 dark:bg-emerald-950/20 dark:text-emerald-400 dark:border-emerald-900/50';
      case 'GRAMMAR':
        return 'bg-purple-50 text-purple-700 border-purple-100 dark:bg-purple-950/20 dark:text-purple-400 dark:border-purple-900/50';
      case 'PRACTICE':
      default:
        return 'bg-blue-50 text-primary border-blue-100 dark:bg-blue-950/20 dark:text-blue-400 dark:border-blue-900/50';
    }
  };

  const getRelativeTime = (date: Date) => {
    const diffMs = Date.now() - new Date(date).getTime();
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMins / 60);

    if (diffMins < 1) return 'Just now';
    if (diffMins < 60) return `${diffMins}m ago`;
    if (diffHours < 24) return `${diffHours}h ago`;
    return new Date(date).toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
  };

  const filterOptions: { label: string; value: typeof filter }[] = [
    { label: 'All', value: 'ALL' },
    { label: 'Practice', value: 'PRACTICE' },
    { label: 'Vocabulary', value: 'VOCAB' },
    { label: 'Grammar', value: 'GRAMMAR' }
  ];

  return (
    <Card className="flex flex-col h-[480px]">
      <CardHeader className="pb-2">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <CardTitle className="text-base font-bold">Activity timeline</CardTitle>
            <CardDescription className="text-xs text-slate-700 dark:text-slate-300">Review your recent studies and accomplishments</CardDescription>
          </div>
          {/* Timeline filter controls */}
          <div className="flex items-center space-x-1 border border-slate-100 dark:border-slate-800 rounded-lg p-0.5 bg-slate-50 dark:bg-slate-900/60 w-fit">
            {filterOptions.map(opt => (
              <button
                key={opt.value}
                onClick={() => setFilter(opt.value)}
                className={cn(
                  "px-2.5 py-1 text-xs font-semibold rounded-md transition-all",
                  filter === opt.value
                    ? "bg-white dark:bg-slate-800 text-slate-800 dark:text-white shadow-sm"
                    : "text-slate-700 hover:text-slate-900 dark:text-slate-300 dark:hover:text-white"
                )}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>
      </CardHeader>
      
      <CardContent className="flex-1 overflow-y-auto custom-scrollbar p-6 pt-4 space-y-4">
        {filteredLogs.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-full text-slate-700 dark:text-slate-300 space-y-2">
            <Compass className="h-8 w-8 stroke-1 opacity-70 animate-spin" />
            <p className="text-xs">No activity logged in this section yet.</p>
          </div>
        ) : (
          <div className="relative border-l border-slate-200 dark:border-slate-800 ml-3.5 pl-6 space-y-5">
            <AnimatePresence initial={false}>
              {filteredLogs.map((log) => (
                <motion.div
                  key={log.id}
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -10 }}
                  transition={{ duration: 0.2 }}
                  className="relative group"
                >
                  {/* Outer point */}
                  <span className="absolute -left-10 top-0.5 flex h-7 w-7 items-center justify-center rounded-full bg-slate-100 border border-white dark:border-slate-950 dark:bg-slate-900 shadow-sm group-hover:scale-110 transition-transform">
                    {getLogIcon(log.type)}
                  </span>
                  
                  <div className="space-y-1">
                    <p className="text-xs font-semibold text-slate-700 dark:text-slate-200">
                      {log.actionText}
                    </p>
                    <div className="flex items-center space-x-2">
                      <span className={cn("inline-flex items-center rounded-full border px-1.5 py-0.5 text-[9px] font-bold uppercase tracking-wider", getBadgeColor(log.type))}>
                        {log.type}
                      </span>
                      <span className="text-[10px] text-slate-750 dark:text-slate-200 font-medium">
                        {getRelativeTime(log.createdAt)}
                      </span>
                    </div>
                  </div>
                </motion.div>
              ))}
            </AnimatePresence>
          </div>
        )}
      </CardContent>
    </Card>
  );
};
