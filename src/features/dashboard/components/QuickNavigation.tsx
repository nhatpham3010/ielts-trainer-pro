// src/features/dashboard/components/QuickNavigation.tsx
import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Card } from '../../../components/ui/Card';
import { 
  FolderHeart, 
  BookOpen, 
  Ear, 
  BookOpenCheck, 
  FileText, 
  Mic, 
  ArrowRight 
} from 'lucide-react';

export const QuickNavigation: React.FC = () => {
  const navigate = useNavigate();

  const links = [
    { name: 'Vocabulary', path: '/student/vocabulary', desc: 'Spaced repetition flashcards', icon: FolderHeart, color: 'text-emerald-700 bg-emerald-50 dark:bg-emerald-950/20 dark:text-emerald-400' },
    { name: 'Grammar', path: '/student/grammar', desc: 'Structure diagnostics & drills', icon: BookOpen, color: 'text-purple-700 bg-purple-50 dark:bg-purple-950/20 dark:text-purple-400' },
    { name: 'Listening Prep', path: '/student/practice/listening', desc: 'Audio tracks & dictations', icon: Ear, color: 'text-blue-700 bg-blue-50 dark:bg-blue-950/20 dark:text-blue-400' },
    { name: 'Reading Prep', path: '/student/practice/reading', desc: 'Highlighters & margin notes', icon: BookOpenCheck, color: 'text-sky-700 bg-sky-50 dark:bg-sky-950/20 dark:text-sky-400' },
    { name: 'Writing Prep', path: '/student/practice/writing', desc: 'Task 1 & 2 editor sandbox', icon: FileText, color: 'text-amber-700 bg-amber-50 dark:bg-amber-950/20 dark:text-amber-400' },
    { name: 'Speaking Prep', path: '/student/practice/speaking', desc: 'Mic tests & cue card simulation', icon: Mic, color: 'text-rose-700 bg-rose-50 dark:bg-rose-950/20 dark:text-rose-400' },
  ];

  return (
    <div className="space-y-4">
      <h3 className="text-sm font-bold text-slate-400 uppercase tracking-widest leading-none">
        Practice Modules
      </h3>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {links.map((link) => (
          <Card 
            key={link.name}
            onClick={() => navigate(link.path)}
            className="p-5 flex flex-col justify-between border-slate-200/80 hover:border-primary/50 transition-all duration-300 group cursor-pointer shadow-sm bg-white dark:bg-slate-900/60"
          >
            <div className="space-y-4">
              <div className={`h-10 w-10 rounded-lg flex items-center justify-center shrink-0 ${link.color}`}>
                <link.icon className="h-5 w-5" />
              </div>
              <div className="space-y-1">
                <h4 className="font-extrabold text-sm text-slate-800 dark:text-slate-200 font-sans group-hover:text-primary transition-colors">
                  {link.name}
                </h4>
                <p className="text-xs text-slate-400 leading-normal">
                  {link.desc}
                </p>
              </div>
            </div>
            
            <div className="flex items-center space-x-1.5 text-xs font-bold text-primary dark:text-blue-400 mt-6 pt-3 border-t border-slate-50 dark:border-slate-850 opacity-90 group-hover:opacity-100">
              <span>Enter Sandbox</span>
              <ArrowRight className="h-3.5 w-3.5 transform group-hover:translate-x-1 transition-transform" />
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
};
