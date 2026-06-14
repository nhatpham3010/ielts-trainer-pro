// src/features/dashboard/components/WelcomeBanner.tsx
import React from 'react';
import { motion } from 'framer-motion';
import { Flame, Sun, Moon, Info } from 'lucide-react';
import { useAuthStore } from '../../../store/useAuthStore';
import { useDashboardStore } from '../../../store/useDashboardStore';

interface WelcomeBannerProps {
  streakCount: number;
}

export const WelcomeBanner: React.FC<WelcomeBannerProps> = ({ streakCount }) => {
  const { user } = useAuthStore();
  const { theme, toggleTheme } = useDashboardStore();

  const getGreeting = () => {
    const hrs = new Date().getHours();
    if (hrs < 12) return 'Good morning';
    if (hrs < 18) return 'Good afternoon';
    return 'Good evening';
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: -20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
      className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-primary to-blue-600 p-6 md:p-8 text-white shadow-premium flex flex-col md:flex-row md:items-center justify-between gap-6"
    >
      {/* Background decoration bubbles */}
      <div className="absolute -right-10 -top-10 h-40 w-40 rounded-full bg-white/5 blur-2xl pointer-events-none" />
      <div className="absolute right-20 -bottom-20 h-44 w-44 rounded-full bg-blue-500/10 blur-xl pointer-events-none" />

      <div className="space-y-2 z-10">
        <h2 className="text-2xl font-extrabold font-sans md:text-3xl tracking-tight">
          {getGreeting()}, {user?.firstName || 'Scholar'}!
        </h2>
        <p className="text-blue-100 text-sm max-w-md font-medium">
          Ready for today's sandboxed practice? Your data is secure in your local browser sandbox.
        </p>
      </div>

      <div className="flex items-center space-x-4 z-10 shrink-0">
        {/* Streak Counter */}
        <div className="flex items-center space-x-2 rounded-xl bg-white/10 px-4 py-2.5 backdrop-blur-md border border-white/20 shadow-sm">
          <Flame className="h-5 w-5 text-orange-400 fill-orange-400 animate-pulse" />
          <div>
            <p className="text-xs text-blue-100 leading-none">Study Streak</p>
            <p className="text-lg font-bold font-sans mt-0.5">{streakCount} Days</p>
          </div>
        </div>

        {/* Theme Toggle Button */}
        <button
          onClick={toggleTheme}
          className="flex h-11 w-11 items-center justify-center rounded-xl bg-white/10 hover:bg-white/20 transition-all border border-white/20 shadow-sm"
          title="Toggle light/dark mode"
        >
          {theme === 'light' ? (
            <Moon className="h-5 w-5 text-blue-100" />
          ) : (
            <Sun className="h-5 w-5 text-yellow-300" />
          )}
        </button>
      </div>
    </motion.div>
  );
};
