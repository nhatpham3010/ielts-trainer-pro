// src/routes/RouteGuards.tsx
import React from 'react';
import { Navigate, Outlet } from 'react-router-dom';
import { useAuthStore } from '../store/useAuthStore';
import { UserRole } from '../types';

interface GuardProps {
  allowedRoles?: UserRole[];
}

export const ProtectedRoute: React.FC<GuardProps> = ({ allowedRoles }) => {
  const { isAuthenticated, user, isLoading } = useAuthStore();

  // Wait for session initialization
  if (isLoading) {
    return (
      <div className="flex h-screen w-screen items-center justify-center bg-slate-50">
        <div className="flex flex-col items-center space-y-4">
          <div className="h-10 w-10 animate-spin rounded-full border-4 border-slate-200 border-t-primary" />
          <span className="font-sans text-sm font-semibold text-slate-500">Loading your profile...</span>
        </div>
      </div>
    );
  }

  // Redirect to login if unauthenticated
  if (!isAuthenticated || !user) {
    return <Navigate to="/auth/login" replace />;
  }

  // Redirect to respective dashboard if roles do not match
  if (allowedRoles && !allowedRoles.includes(user.role)) {
    console.warn(`Access denied: User role ${user.role} is not permitted for this route.`);
    if (user.role === 'STUDENT') {
      return <Navigate to="/student/dashboard" replace />;
    } else {
      return <Navigate to="/teacher/dashboard" replace />;
    }
  }

  return <Outlet />;
};

export const UnprotectedRoute: React.FC = () => {
  const { isAuthenticated, user, isLoading } = useAuthStore();

  if (isLoading) return null;

  // If already logged in, bypass login screen
  if (isAuthenticated && user) {
    if (user.role === 'STUDENT') {
      return <Navigate to="/student/dashboard" replace />;
    } else {
      return <Navigate to="/teacher/dashboard" replace />;
    }
  }

  return <Outlet />;
};
