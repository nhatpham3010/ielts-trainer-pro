// src/features/dashboard/components/StatsGrid.tsx
import React from 'react';
import { motion } from 'framer-motion';
import { Clock, FolderHeart, BookOpen, GraduationCap } from 'lucide-react';
import { Card } from '../../../components/ui/Card';

interface StatsGridProps {
  totalHours: number;
  vocabCount: number;
  grammarCount: number;
  overallBand: number;
}

export const StatsGrid: React.FC<StatsGridProps> = ({
  totalHours,
  vocabCount,
  grammarCount,
  overallBand
}) => {
  const items = [
    {
      title: 'Study Time',
      value: `${totalHours} Hours`,
      desc: 'Estimated active study logs',
      icon: Clock,
      color: 'text-primary bg-blue-50 dark:bg-blue-950/40 dark:text-blue-400'
    },
    {
      title: 'Lexical Resource',
      value: `${vocabCount} Words`,
      desc: 'Vocabulary flashcards logged',
      icon: FolderHeart,
      color: 'text-emerald-700 bg-emerald-50 dark:bg-emerald-950/40 dark:text-emerald-400'
    },
    {
      title: 'Grammar Modules',
      value: `${grammarCount} Topics`,
      desc: 'Grammar tasks reviewed',
      icon: BookOpen,
      color: 'text-purple-700 bg-purple-50 dark:bg-purple-950/40 dark:text-purple-400'
    },
    {
      title: 'Sandbox Band Estimation',
      value: `Band ${overallBand}`,
      desc: 'Calculated average score',
      icon: GraduationCap,
      color: 'text-amber-700 bg-amber-50 dark:bg-amber-950/40 dark:text-amber-400'
    }
  ];

  const container = {
    hidden: { opacity: 0 },
    show: {
      opacity: 1,
      transition: {
        staggerChildren: 0.1
      }
    }
  };

  const cardAnim = {
    hidden: { opacity: 0, y: 10 },
    show: { opacity: 1, y: 0, transition: { duration: 0.3 } }
  };

  return (
    <motion.div
      variants={container}
      initial="hidden"
      animate="show"
      className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4"
    >
      {items.map((item) => (
        <motion.div key={item.title} variants={cardAnim}>
          <Card className="p-5 flex items-center space-x-4 h-full border-slate-200/80 shadow-sm bg-white dark:bg-slate-900/60 transition-transform duration-300 hover:scale-[1.015]">
            <div className={`h-11 w-11 rounded-xl flex items-center justify-center shrink-0 ${item.color}`}>
              <item.icon className="h-5 w-5" />
            </div>
            <div>
              <p className="text-[10px] font-bold text-slate-700 dark:text-slate-300 uppercase tracking-widest leading-none mb-1">
                {item.title}
              </p>
              <p className="text-xl font-extrabold text-slate-800 dark:text-slate-100 font-sans leading-none mt-1">
                {item.value}
              </p>
              <p className="text-[10px] text-slate-700 dark:text-slate-300 mt-1.5">{item.desc}</p>
            </div>
          </Card>
        </motion.div>
      ))}
    </motion.div>
  );
};
