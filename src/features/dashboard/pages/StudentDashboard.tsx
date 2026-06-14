// src/features/dashboard/pages/StudentDashboard.tsx
import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { useAuthStore } from '../../../store/useAuthStore';
import { useDashboardStore } from '../../../store/useDashboardStore';
import { DashboardService, StudentStatsSummary } from '../../../services/dashboardService';
import { ActivityLog, WritingDraft, UserGoal } from '../../../types';

// Components
import { WelcomeBanner } from '../components/WelcomeBanner';
import { GoalProgress } from '../components/GoalProgress';
import { StatsGrid } from '../components/StatsGrid';
import { ProgressCharts } from '../components/ProgressCharts';
import { ActivityTimeline } from '../components/ActivityTimeline';
import { QuickNavigation } from '../components/QuickNavigation';
import { BandPredictor } from '../components/BandPredictor';
import { RecentWritingDrafts } from '../components/RecentWritingDrafts';
import { ContinueLearning } from '../components/ContinueLearning';

export const StudentDashboard: React.FC = () => {
  const { user } = useAuthStore();
  const { initializeTheme } = useDashboardStore();

  const [stats, setStats] = useState<StudentStatsSummary | null>(null);
  const [goal, setGoal] = useState<UserGoal | null>(null);
  const [timeline, setTimeline] = useState<ActivityLog[]>([]);
  const [drafts, setDrafts] = useState<WritingDraft[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadDashboardData = async () => {
    if (!user) {
      console.warn("[StudentDashboard] No active user session detected during load.");
      return;
    }
    
    setLoading(true);
    setError(null);
    console.log(`[StudentDashboard] Commencing loading sequence for student: ${user.id}`);
    
    try {
      const studentGoal = await DashboardService.getUserGoal(user.id);
      console.log("[StudentDashboard] User Goal retrieved:", studentGoal);
      
      const studentStats = await DashboardService.getStudentStats(user.id);
      console.log("[StudentDashboard] User Statistics retrieved:", studentStats);
      
      const recentTimeline = await DashboardService.getActivityTimeline(user.id);
      console.log("[StudentDashboard] User Timeline retrieved:", recentTimeline);
      
      const recentDrafts = await DashboardService.getRecentWritingDrafts(user.id);
      console.log("[StudentDashboard] User Drafts retrieved:", recentDrafts);

      setGoal(studentGoal);
      setStats(studentStats);
      setTimeline(recentTimeline);
      setDrafts(recentDrafts);
      console.log("[StudentDashboard] Loading sequence completed successfully.");
    } catch (err: any) {
      console.error("[StudentDashboard] Fatal error loading dashboard data:", err);
      setError(err.message || "An unexpected error occurred while loading dashboard statistics.");
    } finally {
      setLoading(false);
    }
  };

  // Initialize theme and load student metrics
  useEffect(() => {
    initializeTheme();
    loadDashboardData();
  }, [user, initializeTheme]);

  // Handle logging study time increment
  const handleLogMinutes = async (mins: number) => {
    if (!user) return;
    try {
      const updatedGoal = await DashboardService.addStudyMinutes(user.id, mins);
      setGoal(updatedGoal);
      
      // Refresh timeline logs
      const recentTimeline = await DashboardService.getActivityTimeline(user.id);
      setTimeline(recentTimeline);
      
      // Increment study hours dynamically in layout
      if (stats) {
        setStats({
          ...stats,
          totalStudyHours: stats.totalStudyHours + Math.round(mins / 60)
        });
      }
    } catch (err) {
      console.error("Failed to increment study minutes:", err);
    }
  };

  if (error) {
    return (
      <div className="flex h-[60vh] w-full items-center justify-center p-4">
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 max-w-md w-full text-center shadow-premium space-y-4">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-red-50 dark:bg-red-950/20 border border-red-100 dark:border-red-900 text-red-600 dark:text-red-400">
            <span className="text-xl font-bold">!</span>
          </div>
          <h3 className="font-extrabold text-lg text-slate-900 dark:text-white font-sans">Failed to Load Dashboard</h3>
          <p className="text-xs text-slate-700 dark:text-slate-300 leading-relaxed">{error}</p>
          <div className="pt-2 flex justify-center">
            <button
              onClick={loadDashboardData}
              className="px-4 py-2 bg-primary text-white rounded-md text-xs font-semibold hover:bg-primary/90 transition-colors shadow-sm"
            >
              Retry Connection
            </button>
          </div>
        </div>
      </div>
    );
  }
 
  if (loading || !stats || !goal) {
    return (
      <div className="flex h-[60vh] w-full items-center justify-center">
        <div className="flex flex-col items-center space-y-4">
          <div className="h-10 w-10 animate-spin rounded-full border-4 border-slate-200 border-t-primary" />
          <span className="text-xs font-semibold text-slate-700 dark:text-slate-300">Loading student workspace...</span>
        </div>
      </div>
    );
  }

  const getDataTypeState = () => {
    if (!stats) return 'NO_DATA';
    if (stats.vocabLearned === 0 && stats.grammarCompleted === 0 && timeline.length === 0) {
      return 'NO_DATA';
    }
    // If the student has studied or completed tests
    if (stats.vocabLearned > 2 || stats.totalStudyHours > 24 || timeline.length > 3) {
      return 'REAL_DATA';
    }
    return 'MOCK_DATA';
  };

  const dataType = getDataTypeState();

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="space-y-6 pb-12 animate-fade-in"
    >
      {/* 1. Greeting & Streak Banner */}
      <WelcomeBanner streakCount={goal.streakCount} />

      {/* 2. Data State Notification Banner */}
      {dataType === 'NO_DATA' && (
        <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm dark:bg-slate-900 dark:border-slate-800">
          <h3 className="text-sm font-bold text-slate-800 dark:text-slate-100 font-sans">
            👋 Start your learning journey!
          </h3>
          <p className="text-xs text-slate-600 dark:text-slate-350 leading-relaxed mt-1">
            You do not have any recorded study logs yet. Try completing some exercises to populate your stats:
          </p>
          <div className="flex flex-wrap gap-2 mt-4 text-[10px]">
            <span className="bg-blue-50 border border-blue-100 text-primary px-2.5 py-1 rounded-md font-bold uppercase tracking-wider dark:bg-blue-950/20 dark:text-blue-400 dark:border-blue-900">
              1. Log time under Daily Goal
            </span>
            <span className="bg-emerald-50 border border-emerald-100 text-emerald-700 px-2.5 py-1 rounded-md font-bold uppercase tracking-wider dark:bg-emerald-950/20 dark:text-emerald-400 dark:border-emerald-900">
              2. Master Vocabulary
            </span>
            <span className="bg-purple-50 border border-purple-100 text-purple-700 px-2.5 py-1 rounded-md font-bold uppercase tracking-wider dark:bg-purple-950/20 dark:text-purple-400 dark:border-purple-900">
              3. Perform Grammar Drills
            </span>
          </div>
        </div>
      )}

      {dataType === 'MOCK_DATA' && (
        <div className="rounded-xl border border-amber-200/60 bg-amber-50/40 p-4 shadow-sm dark:bg-amber-950/10 dark:border-amber-900/40 flex items-center space-x-2.5 text-xs text-amber-800 dark:text-amber-400 font-medium">
          <span className="h-1.5 w-1.5 rounded-full bg-amber-600 dark:bg-amber-500 shrink-0" />
          <span>
            💡 **Demo Sandbox Active:** The statistics card metrics below show seeded mock data. Log study time under **Daily Study Goal** or review vocabulary cards to begin recording your actual dashboard metrics.
          </span>
        </div>
      )}

      {dataType === 'REAL_DATA' && (
        <div className="rounded-xl border border-emerald-200 bg-emerald-50/40 p-4 shadow-sm dark:bg-emerald-950/10 dark:border-emerald-900/40 flex items-center space-x-2.5 text-xs text-emerald-800 dark:text-emerald-400 font-medium">
          <span className="relative flex h-2 w-2 shrink-0">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
            <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-600 dark:bg-emerald-500"></span>
          </span>
          <span>
            ✅ **Active Progress Tracking:** You are currently viewing your real dashboard metrics and learning history.
          </span>
        </div>
      )}

      {/* 3. Stats Grid Row */}
      <StatsGrid
        totalHours={stats.totalStudyHours}
        vocabCount={stats.vocabLearned}
        grammarCount={stats.grammarCompleted}
        overallBand={stats.overallBand}
      />

      {/* 4. Main Dashboard Widget Deck (3 Column responsive layout) */}
      <div className="grid gap-6 lg:grid-cols-3">
        {/* Left Col: Study Goal Progress */}
        <div className="lg:col-span-1">
          <GoalProgress
            completedMinutes={goal.completedMinutes}
            targetMinutes={goal.targetMinutes}
            onLogMinutes={handleLogMinutes}
          />
        </div>

        {/* Mid Col: Band Gap Predictor */}
        <div className="lg:col-span-1">
          <BandPredictor 
            currentBand={stats.overallBand}
            targetBand={7.5}
          />
        </div>

        {/* Right Col: Continue Learning */}
        <div className="lg:col-span-1">
          <ContinueLearning />
        </div>
      </div>

      {/* 5. Chart Visualization Row */}
      <ProgressCharts />

      {/* 6. Timeline & Writing Drafts Row */}
      <div className="grid gap-6 md:grid-cols-2">
        <RecentWritingDrafts drafts={drafts} />
        <ActivityTimeline activities={timeline} />
      </div>

      {/* 7. Quick Module Navigation cards */}
      <QuickNavigation />
    </motion.div>
  );
};
export default StudentDashboard;
