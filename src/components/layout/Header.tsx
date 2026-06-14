// src/components/layout/Header.tsx
import React from 'react';
import { useLocation } from 'react-router-dom';
import { Menu, WifiOff, Bell } from 'lucide-react';
import { useUIStore } from '../../store/useUIStore';

export const Header: React.FC = () => {
  const location = useLocation();
  const { toggleMobileMenu } = useUIStore();

  // Map path routes to beautiful, readable page headers
  const getHeaderTitle = (pathname: string) => {
    const segments = pathname.split('/').filter(Boolean);
    if (segments.length === 0) return 'Welcome';
    
    const lastSegment = segments[segments.length - 1];
    
    // Capitalize and format
    const title = lastSegment
      .replace(/-/g, ' ')
      .replace(/\b\w/g, (char) => char.toUpperCase());

    if (pathname.includes('/student/practice/')) {
      return `${title} Preparation`;
    }
    
    return title;
  };

  return (
    <header className="sticky top-0 z-30 flex h-16 w-full items-center justify-between px-6 glass-header">
      {/* Left section: mobile toggle and page title */}
      <div className="flex items-center space-x-4">
        <button
          onClick={toggleMobileMenu}
          className="flex h-10 w-10 items-center justify-center rounded-lg border border-slate-200 text-slate-500 hover:text-slate-800 lg:hidden"
        >
          <Menu className="h-5 w-5" />
        </button>
        <h1 className="font-sans text-xl font-bold tracking-tight text-slate-900 md:text-2xl">
          {getHeaderTitle(location.pathname)}
        </h1>
      </div>

      {/* Right section: offline badge and notifications */}
      <div className="flex items-center space-x-4">
        {/* Local-First Indicator */}
        <div className="flex items-center space-x-1.5 rounded-full bg-blue-50/80 border border-blue-100 px-3 py-1 text-xs font-semibold text-primary">
          <span className="relative flex h-2 w-2">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-blue-400 opacity-75"></span>
            <span className="relative inline-flex rounded-full h-2 w-2 bg-primary"></span>
          </span>
          <span className="hidden sm:inline font-sans">Local Database Mode</span>
        </div>

        {/* Notifications Icon (Mock) */}
        <button className="relative flex h-10 w-10 items-center justify-center rounded-lg border border-slate-200 text-slate-500 hover:text-slate-800 transition-colors">
          <Bell className="h-4 w-4" />
          <span className="absolute right-2.5 top-2.5 h-1.5 w-1.5 rounded-full bg-primary" />
        </button>
      </div>
    </header>
  );
};
