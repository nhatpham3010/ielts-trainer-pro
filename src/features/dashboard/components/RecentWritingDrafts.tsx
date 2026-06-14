// src/features/dashboard/components/RecentWritingDrafts.tsx
import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '../../../components/ui/Card';
import { WritingDraft } from '../../../types';
import { Edit3, ArrowRight, BookOpen } from 'lucide-react';
import { Button } from '../../../components/ui/Button';

interface RecentWritingDraftsProps {
  drafts: WritingDraft[];
}

export const RecentWritingDrafts: React.FC<RecentWritingDraftsProps> = ({ drafts }) => {
  const navigate = useNavigate();

  const handleResume = (draft: WritingDraft) => {
    navigate(`/student/practice/writing?resume=${draft.id}`);
  };

  const getRelativeTime = (date: Date) => {
    const diffMs = Date.now() - new Date(date).getTime();
    const diffHours = Math.floor(diffMs / 3600000);
    if (diffHours < 1) return 'Just now';
    if (diffHours < 24) return `${diffHours}h ago`;
    return new Date(date).toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
  };

  return (
    <Card className="flex flex-col h-full border-slate-200/80 shadow-sm bg-white dark:bg-slate-900/60">
      <CardHeader className="pb-2">
        <CardTitle className="text-base font-bold flex items-center space-x-2">
          <Edit3 className="h-4 w-4 text-primary" />
          <span>Recent writing drafts</span>
        </CardTitle>
        <CardDescription className="text-xs text-slate-700 dark:text-slate-300">Pick up where you left off in your essays</CardDescription>
      </CardHeader>
      
      <CardContent className="flex-1 p-6 pt-2 space-y-4">
        {drafts.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-full text-slate-700 dark:text-slate-300 space-y-2 py-6">
            <BookOpen className="h-8 w-8 stroke-1 opacity-70" />
            <p className="text-xs">No writing drafts saved locally yet.</p>
            <Button size="sm" variant="outline" className="text-xs mt-2" onClick={() => navigate('/student/practice/writing')}>
              Start Writing Task
            </Button>
          </div>
        ) : (
          <div className="space-y-4">
            {drafts.map((draft) => (
              <div 
                key={draft.id} 
                className="p-3.5 border border-slate-100 dark:border-slate-800 rounded-xl space-y-2.5 bg-slate-50/50 dark:bg-slate-900/20 group hover:border-primary/30 transition-colors cursor-pointer"
                onClick={() => handleResume(draft)}
              >
                <div className="flex items-center justify-between">
                  <span className="font-extrabold text-xs text-slate-700 dark:text-slate-300 font-sans">
                    Writing Task {draft.taskNumber}
                  </span>
                  <span className="text-[10px] text-slate-650 dark:text-slate-200 font-semibold uppercase">
                    {getRelativeTime(draft.updatedAt)}
                  </span>
                </div>
                
                <h4 className="text-xs font-bold text-slate-800 dark:text-slate-150 truncate leading-none">
                  {draft.title}
                </h4>
                
                <p className="text-[11px] text-slate-700 dark:text-slate-300 line-clamp-2 leading-relaxed">
                  "{draft.draftText}"
                </p>
                
                <div className="flex items-center justify-between pt-2 border-t border-slate-100/50 dark:border-slate-800/50 text-[10px] text-slate-700 dark:text-slate-300">
                  <span>Word Count: **{draft.wordCount} words**</span>
                  <span className="flex items-center space-x-1 font-bold text-primary dark:text-blue-400 group-hover:text-primary-hover">
                    <span>Resume</span>
                    <ArrowRight className="h-3 w-3 transform group-hover:translate-x-0.5 transition-transform" />
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
};
