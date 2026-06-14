// src/components/layout/AppShell.tsx
import React from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Sidebar } from './Sidebar';
import { Header } from './Header';

export const AppShell: React.FC = () => {
  const location = useLocation();

  return (
    <div className="relative flex min-h-screen w-full bg-slate-50">
      {/* Sidebar Navigation */}
      <Sidebar />

      {/* Main Core View Area */}
      <div className="flex flex-1 flex-col overflow-hidden min-w-0">
        {/* Header Navigation */}
        <Header />

        {/* Route Pages Content */}
        <main className="flex-1 overflow-x-hidden p-6 md:p-8">
          <AnimatePresence mode="wait">
            <motion.div
              key={location.pathname}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -12 }}
              transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
              className="mx-auto w-full max-w-7xl h-full"
            >
              <Outlet />
            </motion.div>
          </AnimatePresence>
        </main>
      </div>
    </div>
  );
};
