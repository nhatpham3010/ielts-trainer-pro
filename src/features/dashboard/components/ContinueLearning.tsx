// src/features/dashboard/components/ContinueLearning.tsx
import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '../../../components/ui/Card';
import { 
  Play, 
  Library, 
  BookOpen, 
  Ear, 
  BookOpenCheck, 
  FileText, 
  Mic 
} from 'lucide-react';
import { Button } from '../../../components/ui/Button';

export const ContinueLearning: React.FC = () => {
  const navigate = useNavigate();

  const activeResumes = [
    {
      module: 'Vocabulary',
      actionText: 'Review Box 1 Flashcards',
      details: '2 cards waiting in Leitner box',
      path: '/student/vocabulary',
      icon: Library,
      color: 'text-emerald-700 bg-emerald-50 dark:bg-emerald-950/20 dark:text-emerald-400'
    },
    {
      module: 'Grammar',
      actionText: 'Tense Restructuring',
      details: 'Advanced conditionals test',
      path: '/student/grammar',
      icon: BookOpen,
      color: 'text-purple-700 bg-purple-50 dark:bg-purple-950/20 dark:text-purple-400'
    },
    {
      module: 'Reading Prep',
      actionText: 'Digital Currencies',
      details: 'Resume passage - 15m left',
      path: '/student/practice/reading',
      icon: BookOpenCheck,
      color: 'text-sky-700 bg-sky-50 dark:bg-sky-950/20 dark:text-sky-400'
    }
  ];

  return (
    <Card className="flex flex-col h-full border-slate-200/80 shadow-sm bg-white dark:bg-slate-900/60">
      <CardHeader className="pb-2">
        <CardTitle className="text-base font-bold flex items-center space-x-2">
          <Play className="h-4 w-4 text-primary fill-primary/10" />
          <span>Continue learning</span>
        </CardTitle>
        <CardDescription className="text-xs text-slate-700 dark:text-slate-300">Resume active practice milestones</CardDescription>
      </CardHeader>
      
      <CardContent className="flex-1 p-6 pt-2 space-y-4">
        <div className="space-y-3">
          {activeResumes.map((item) => (
            <div 
               key={item.module}
               onClick={() => navigate(item.path)}
               className="flex items-center justify-between p-3 border border-slate-100 dark:border-slate-800 rounded-xl hover:border-primary/20 hover:bg-slate-50/50 dark:hover:bg-slate-900/20 transition-all duration-200 cursor-pointer group"
            >
              <div className="flex items-center space-x-3 min-w-0">
                <div className={`h-9 w-9 rounded-lg flex items-center justify-center shrink-0 ${item.color}`}>
                  <item.icon className="h-4.5 w-4.5" />
                </div>
                <div className="min-w-0 space-y-0.5">
                  <p className="text-[10px] font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wide">
                    {item.module}
                  </p>
                  <p className="text-xs font-bold text-slate-800 dark:text-slate-200 truncate">
                    {item.actionText}
                  </p>
                  <p className="text-[10px] text-slate-700 dark:text-slate-300 truncate font-medium">
                    {item.details}
                  </p>
                </div>
              </div>
              
              <Button 
                size="sm" 
                variant="ghost" 
                className="h-8 w-8 p-0 rounded-full hover:bg-primary hover:text-white shrink-0 shadow-sm"
              >
                <Play className="h-3.5 w-3.5 fill-current ml-0.5 group-hover:scale-105 transition-transform" />
              </Button>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
};
