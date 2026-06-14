// src/App.tsx
import React, { useEffect } from 'react';
import { BrowserRouter } from 'react-router-dom';
import { AppRoutes } from './routes';
import { useAuthStore } from './store/useAuthStore';
import { seedMockData } from './config/db';

export const App: React.FC = () => {
  const { initializeSession } = useAuthStore();

  useEffect(() => {
    const initApp = async () => {
      try {
        // Initialize local IndexedDB seeded records
        await seedMockData();
        // Load local storage auth session
        await initializeSession();
      } catch (err) {
        console.error("Critical error during application initialization:", err);
      }
    };
    initApp();
  }, [initializeSession]);

  return (
    <BrowserRouter>
      <AppRoutes />
    </BrowserRouter>
  );
};
export default App;
