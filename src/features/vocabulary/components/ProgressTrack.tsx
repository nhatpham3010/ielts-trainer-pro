// src/features/vocabulary/components/ProgressTrack.tsx
import React, { useEffect, useState } from 'react';
import { useVocabularyStore } from '../../../store/useVocabularyStore';
import { db } from '../../../config/db';
import { 
  Layers, 
  GraduationCap, 
  Calendar,
  Sparkles,
  BookOpenCheck,
  Flame,
  CheckCircle,
  XCircle,
  Activity,
  Award
} from 'lucide-react';
import { Card } from '../../../components/ui/Card';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  ArcElement,
  Tooltip,
  Legend
} from 'chart.js';
import { Doughnut, Bar } from 'react-chartjs-2';

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  ArcElement,
  Tooltip,
  Legend
);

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

export const ProgressTrack: React.FC = () => {
  const { vocabulary, progress, favorites } = useVocabularyStore();

  const [streak, setStreak] = useState(0);
  const [accuracy, setAccuracy] = useState(100);
  const [recentReviews, setRecentReviews] = useState<any[]>([]);
  const [weeklyCounts, setWeeklyCounts] = useState<number[]>([]);
  const [weeklyLabels, setWeeklyLabels] = useState<string[]>([]);

  useEffect(() => {
    const loadSRSAnalytics = async () => {
      try {
        // 1. Load Streak from goals
        const goal = await db.userGoals.where('userId').equals('student-1').first();
        setStreak(goal?.streakCount || 0);

        // 2. Load VOCAB activity logs
        const logs = await db.activityLogs
          .where('type')
          .equals('VOCAB')
          .toArray();

        // Sort by date descending
        const sortedLogs = logs.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
        
        // Extract recent reviews
        const parsedReviews = sortedLogs
          .filter(l => l.actionText.includes('Reviewed vocabulary'))
          .slice(0, 5)
          .map(l => {
            const isCorrect = l.actionText.includes('Correct');
            // Extract word name enclosed in quotes: Reviewed vocabulary: "word"
            const match = l.actionText.match(/"([^"]+)"/);
            const wordName = match ? match[1] : 'Vocabulary';
            return {
              id: l.id,
              wordName,
              isCorrect,
              date: new Date(l.createdAt)
            };
          });
        setRecentReviews(parsedReviews);

        // Compute overall accuracy
        const totalReviews = logs.filter(l => l.actionText.includes('Reviewed vocabulary'));
        if (totalReviews.length > 0) {
          const correctReviews = totalReviews.filter(l => l.actionText.includes('Correct'));
          setAccuracy(Math.round((correctReviews.length / totalReviews.length) * 100));
        } else {
          setAccuracy(100);
        }

        // 3. Compute weekly review counts (last 7 days)
        const days = Array.from({ length: 7 }).map((_, idx) => {
          const d = new Date();
          d.setDate(d.getDate() - idx);
          return d;
        }).reverse();

        const labels = days.map(d => d.toLocaleDateString(undefined, { weekday: 'short' }));
        const counts = days.map(day => {
          const start = new Date(day.setHours(0, 0, 0, 0)).getTime();
          const end = new Date(day.setHours(23, 59, 59, 999)).getTime();
          return totalReviews.filter(l => {
            const t = new Date(l.createdAt).getTime();
            return t >= start && t <= end;
          }).length;
        });

        setWeeklyLabels(labels);
        setWeeklyCounts(counts);

      } catch (err) {
        console.error('[ProgressTrack] Error loading analytics:', err);
      }
    };

    if (vocabulary && progress) {
      loadSRSAnalytics();
    }
  }, [vocabulary, progress]);

  if (vocabulary === undefined || progress === undefined) {
    return (
      <div className="flex h-60 w-full items-center justify-center">
        <div className="flex flex-col items-center space-y-3">
          <div className="h-8 w-8 animate-spin rounded-full border-4 border-slate-200 border-t-primary" />
          <span className="text-xs font-semibold text-slate-900 dark:text-white">Loading progress data...</span>
        </div>
      </div>
    );
  }

  if (progress.length === 0) {
    return (
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-10 text-center text-slate-900 dark:text-white space-y-3 max-w-md mx-auto">
        <Layers className="h-8 w-8 text-primary mx-auto" />
        <h3 className="font-bold text-sm">No SRS Progress Yet</h3>
        <p className="text-xs">Start reviewing flashcards in the "Flashcards (SRS)" tab to track your Spaced Repetition progress here.</p>
      </div>
    );
  }

  const totalWords = vocabulary.length || 0;
  const learnedCount = progress.length || 0;
  
  const getBoxValue = (p: any) => {
    if (p && typeof p.box === 'object' && p.box !== null) {
      return p.box.box !== undefined ? p.box.box : 1;
    }
    return p ? (typeof p.box === 'number' ? p.box : parseInt(p.box) || 1) : 1;
  };

  const masteredCount = progress.filter(p => getBoxValue(p) === 5).length;
  
  // Review queue: due items (nextReviewDate <= now)
  const now = new Date();
  const reviewQueueCount = progress.filter(p => {
    const box = getBoxValue(p);
    return box < 5 && p.nextReviewDate && new Date(p.nextReviewDate).getTime() <= now.getTime();
  }).length;

  // Box distributions (1 to 5)
  const boxCounts = [0, 0, 0, 0, 0];
  progress.forEach(p => {
    const box = getBoxValue(p);
    if (box >= 1 && box <= 5) {
      boxCounts[box - 1]++;
    }
  });

  // Calculate Estimated IELTS Lexical Band
  const activeItems = progress.filter(p => getBoxValue(p) >= 2);
  const bandSum = activeItems.reduce((acc, p) => {
    const item = vocabulary.find(v => v.id === p.wordId);
    return acc + (item?.bandDifficulty || 6.5);
  }, 0);
  const estimatedBand = activeItems.length > 0 ? (bandSum / activeItems.length) : 5.5;

  const boxColors = [
    '#EF4444', // Box 1
    '#F59E0B', // Box 2
    '#3B82F6', // Box 3
    '#6366F1', // Box 4
    '#10B981'  // Box 5
  ];

  const boxNames = [
    'Box 1: New / Difficult',
    'Box 2: Learning / Hard',
    'Box 3: Review / Moderate',
    'Box 4: Review / Advanced',
    'Box 5: Mastered'
  ];

  // Upcoming Reviews: sort due items or items due soon ascending
  const upcomingReviews = [...progress]
    .filter(p => getBoxValue(p) < 5)
    .sort((a, b) => new Date(a.nextReviewDate).getTime() - new Date(b.nextReviewDate).getTime())
    .slice(0, 5)
    .map(p => {
      const item = vocabulary.find(v => v.id === p.wordId);
      return {
        id: p.id,
        word: item?.word || 'Word',
        ipa: item?.ipa || '',
        box: getBoxValue(p),
        band: item?.bandDifficulty || 7.0,
        nextReviewDate: p.nextReviewDate
      };
    });

  const formatTimeRemaining = (date: Date) => {
    const diffMs = new Date(date).getTime() - Date.now();
    if (diffMs <= 0) return 'Due now';
    const diffMins = Math.round(diffMs / 60000);
    if (diffMins < 60) return `In ${diffMins} min${diffMins > 1 ? 's' : ''}`;
    const diffHours = Math.round(diffMs / 3600000);
    if (diffHours < 24) return `In ${diffHours} hr${diffHours > 1 ? 's' : ''}`;
    const diffDays = Math.round(diffMs / 86400000);
    return `In ${diffDays} day${diffDays > 1 ? 's' : ''}`;
  };

  // Chart configs
  const doughnutData = {
    labels: ['Box 1', 'Box 2', 'Box 3', 'Box 4', 'Box 5'],
    datasets: [{
      data: boxCounts,
      backgroundColor: boxColors,
      borderWidth: 0
    }]
  };

  const barData = {
    labels: weeklyLabels,
    datasets: [{
      label: 'Cards Reviewed',
      data: weeklyCounts,
      backgroundColor: '#3B82F6',
      borderRadius: 6
    }]
  };

  return (
    <div className="space-y-6">
      {/* Overview Cards Row */}
      <div className="grid gap-4 grid-cols-2 lg:grid-cols-5">
        <Card className="p-4 flex items-center space-x-3 bg-white dark:bg-slate-900 border-slate-200/80 shadow-sm">
          <div className="h-10 w-10 rounded-xl bg-blue-50 dark:bg-blue-900/40 text-primary dark:text-blue-400 flex items-center justify-center shrink-0">
            <Layers className="h-5 w-5" />
          </div>
          <div>
            <span className="text-[9px] font-bold text-slate-900 dark:text-slate-100 uppercase tracking-wider block">Words Learned</span>
            <span className="text-lg font-extrabold text-slate-850 dark:text-white mt-0.5 block">{learnedCount}</span>
          </div>
        </Card>

        <Card className="p-4 flex items-center space-x-3 bg-white dark:bg-slate-900 border-slate-200/80 shadow-sm">
          <div className="h-10 w-10 rounded-xl bg-amber-50 dark:bg-amber-900/40 text-amber-500 flex items-center justify-center shrink-0">
            <Flame className="h-5 w-5 fill-amber-500 text-amber-500" />
          </div>
          <div>
            <span className="text-[9px] font-bold text-slate-900 dark:text-slate-100 uppercase tracking-wider block">Streak</span>
            <span className="text-lg font-extrabold text-slate-850 dark:text-white mt-0.5 block">{streak} Days</span>
          </div>
        </Card>

        <Card className="p-4 flex items-center space-x-3 bg-white dark:bg-slate-900 border-slate-200/80 shadow-sm">
          <div className="h-10 w-10 rounded-xl bg-emerald-50 dark:bg-emerald-900/40 text-emerald-600 flex items-center justify-center shrink-0">
            <GraduationCap className="h-5 w-5" />
          </div>
          <div>
            <span className="text-[9px] font-bold text-slate-900 dark:text-slate-100 uppercase tracking-wider block">Mastered</span>
            <span className="text-lg font-extrabold text-slate-850 dark:text-white mt-0.5 block">{masteredCount}</span>
          </div>
        </Card>

        <Card className="p-4 flex items-center space-x-3 bg-white dark:bg-slate-900 border-slate-200/80 shadow-sm">
          <div className="h-10 w-10 rounded-xl bg-purple-50 dark:bg-purple-900/40 text-purple-600 flex items-center justify-center shrink-0">
            <Award className="h-5 w-5" />
          </div>
          <div>
            <span className="text-[9px] font-bold text-slate-900 dark:text-slate-100 uppercase tracking-wider block">Est. Lexical Band</span>
            <span className="text-lg font-extrabold text-slate-855 dark:text-white mt-0.5 block">{estimatedBand.toFixed(1)}</span>
          </div>
        </Card>

        <Card className="p-4 flex items-center space-x-3 bg-white dark:bg-slate-900 border-slate-200/80 shadow-sm">
          <div className="h-10 w-10 rounded-xl bg-sky-50 dark:bg-sky-900/40 text-sky-500 flex items-center justify-center shrink-0">
            <BookOpenCheck className="h-5 w-5" />
          </div>
          <div>
            <span className="text-[9px] font-bold text-slate-900 dark:text-slate-100 uppercase tracking-wider block">Accuracy</span>
            <span className="text-lg font-extrabold text-slate-850 dark:text-white mt-0.5 block">{accuracy}%</span>
          </div>
        </Card>
      </div>

      {/* Analytics Charts Grid */}
      <div className="grid gap-6 md:grid-cols-2">
        {/* Doughnut distribution chart */}
        <Card className="p-5 bg-white dark:bg-slate-900 border border-slate-200/80 shadow-sm space-y-4">
          <h3 className="text-xs font-bold text-slate-900 dark:text-white uppercase tracking-wider flex items-center space-x-1.5">
            <Layers className="h-4 w-4 text-primary" />
            <span>Leitner Box Distribution</span>
          </h3>
          <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
            <div className="w-36 h-36 shrink-0">
              <Doughnut 
                data={doughnutData} 
                options={{ 
                  cutout: '68%',
                  plugins: { legend: { display: false } }
                }} 
              />
            </div>
            <div className="space-y-1.5 w-full text-xs">
              {boxCounts.map((count, index) => {
                const percentage = learnedCount > 0 ? (count / learnedCount) * 100 : 0;
                return (
                  <div key={index} className="flex items-center justify-between">
                    <div className="flex items-center space-x-1.5 font-medium text-slate-900 dark:text-white">
                      <span className="h-2 w-2 rounded-full shrink-0" style={{ backgroundColor: boxColors[index] }} />
                      <span>{stripMarkdown(boxNames[index])}</span>
                    </div>
                    <span className="font-bold text-slate-900 dark:text-white">{count} ({Math.round(percentage)}%)</span>
                  </div>
                );
              })}
            </div>
          </div>
        </Card>

        {/* Weekly review volume chart */}
        <Card className="p-5 bg-white dark:bg-slate-900 border border-slate-200/80 shadow-sm space-y-4">
          <h3 className="text-xs font-bold text-slate-900 dark:text-white uppercase tracking-wider flex items-center space-x-1.5">
            <Activity className="h-4 w-4 text-primary" />
            <span>Weekly Review Volume</span>
          </h3>
          <div className="h-40">
            <Bar 
              data={barData} 
              options={{ 
                responsive: true,
                maintainAspectRatio: false,
                plugins: { legend: { display: false } },
                scales: {
                  y: { grid: { display: false }, ticks: { precision: 0 } },
                  x: { grid: { display: false } }
                }
              }} 
            />
          </div>
        </Card>
      </div>

      {/* Lists Row: Upcoming Reviews and Review History */}
      <div className="grid gap-6 md:grid-cols-2">
        {/* Upcoming Reviews */}
        <Card className="p-5 bg-white dark:bg-slate-900 border border-slate-200/80 shadow-sm space-y-4">
          <h3 className="text-xs font-bold text-slate-900 dark:text-white uppercase tracking-wider flex items-center space-x-1.5">
            <Calendar className="h-4 w-4 text-primary" />
            <span>Upcoming Reviews (Spaced Due)</span>
          </h3>

          <div className="space-y-3">
            {upcomingReviews.length === 0 ? (
              <p className="text-xs text-slate-900 dark:text-slate-100 py-4 text-center italic">No upcoming reviews scheduled.</p>
            ) : (
              upcomingReviews.map((item, idx) => (
                <div key={item.id} className="flex items-center justify-between p-2.5 rounded-lg border border-slate-100 dark:border-slate-800 hover:bg-slate-50/50 dark:hover:bg-slate-950/20 text-xs">
                  <div className="space-y-0.5">
                    <div className="flex items-center space-x-1.5">
                      <span className="font-extrabold text-slate-900 dark:text-white leading-none">{stripMarkdown(item.word)}</span>
                      <span className="bg-slate-100 dark:bg-slate-800 text-slate-900 dark:text-white px-1 py-0.2 rounded text-[7px] font-bold">
                        Band {item.band.toFixed(1)}
                      </span>
                    </div>
                    <span className="text-[10px] text-slate-900 dark:text-slate-200 italic">{stripMarkdown(item.ipa)}</span>
                  </div>
                  <div className="text-right space-y-0.5">
                    <span className="text-[10px] font-bold block text-primary dark:text-blue-400">
                      {formatTimeRemaining(item.nextReviewDate)}
                    </span>
                    <span className="text-[8px] uppercase tracking-wider font-extrabold px-1.5 py-0.2 rounded bg-amber-50 border border-amber-100/50 text-amber-700 dark:bg-amber-900/20 dark:text-amber-400 dark:border-amber-900/30">
                      Box {stripMarkdown(item.box)}
                    </span>
                  </div>
                </div>
              ))
            )}
          </div>
        </Card>

        {/* Review History */}
        <Card className="p-5 bg-white dark:bg-slate-900 border border-slate-200/80 shadow-sm space-y-4">
          <h3 className="text-xs font-bold text-slate-900 dark:text-white uppercase tracking-wider flex items-center space-x-1.5">
            <BookOpenCheck className="h-4 w-4 text-primary" />
            <span>Recent Review Logs</span>
          </h3>

          <div className="space-y-3">
            {recentReviews.length === 0 ? (
              <p className="text-xs text-slate-900 dark:text-slate-100 py-4 text-center italic">No review attempts recorded today yet.</p>
            ) : (
              recentReviews.map((log) => (
                <div key={log.id} className="flex items-center justify-between p-2.5 rounded-lg border border-slate-100 dark:border-slate-800 hover:bg-slate-50/50 dark:hover:bg-slate-950/20 text-xs">
                  <div className="space-y-0.5 text-left">
                    <span className="font-extrabold text-slate-900 dark:text-white block">{stripMarkdown(log.wordName)}</span>
                    <span className="text-[9px] text-slate-900 dark:text-slate-200 block">
                      {log.date.toLocaleTimeString(undefined, { hour: '2-digit', minute: '2-digit' })}
                    </span>
                  </div>
                  <div>
                    {log.isCorrect ? (
                      <span className="inline-flex items-center space-x-1 bg-emerald-50 border border-emerald-100 text-emerald-700 dark:bg-emerald-900/20 dark:text-emerald-400 dark:border-emerald-900/30 px-2 py-0.5 rounded-full text-[9px] font-bold">
                        <CheckCircle className="h-3 w-3 text-emerald-500 shrink-0" />
                        <span>Correct</span>
                      </span>
                    ) : (
                      <span className="inline-flex items-center space-x-1 bg-red-50 border border-red-100 text-red-650 dark:bg-red-900/20 dark:text-red-400 dark:border-red-900/30 px-2 py-0.5 rounded-full text-[9px] font-bold">
                        <XCircle className="h-3 w-3 text-red-500 shrink-0" />
                        <span>Incorrect</span>
                      </span>
                    )}
                  </div>
                </div>
              ))
            )}
          </div>
        </Card>
      </div>

      {/* Informative Tip */}
      <Card className="p-5 bg-white dark:bg-slate-900 border border-slate-200/80 shadow-sm">
        <div className="rounded-lg bg-blue-50/50 dark:bg-blue-950/20 border border-blue-100/30 p-3 text-[11px] leading-relaxed text-slate-900 dark:text-slate-100 flex items-start space-x-2">
          <Sparkles className="h-4.5 w-4.5 text-primary shrink-0 mt-0.5" />
          <span>
            💡 <span className="font-bold">Spaced Repetition Tip:</span> Focus on clearing out <span className="font-bold">Box 1</span> first. Reviewing these words multiple times in a single day is normal. Once cards reach Box 5 (Mastered), they are archived from your active review deck, showing your solid vocabulary retention!
          </span>
        </div>
      </Card>
    </div>
  );
};
