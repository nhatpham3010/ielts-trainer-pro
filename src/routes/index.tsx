// src/routes/index.tsx
import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { ProtectedRoute, UnprotectedRoute } from './RouteGuards';
import { AppShell } from '../components/layout/AppShell';
import { Login } from '../features/dashboard/pages/Login';
import { StudentDashboard } from '../features/dashboard/pages/StudentDashboard';
import { TeacherDashboard } from '../features/dashboard/pages/TeacherDashboard';
import { VocabularyPage } from '../features/vocabulary/pages/VocabularyPage';
import { GrammarPage } from '../features/grammar/pages/GrammarPage';
import { FeatureStub } from '../components/shared/FeatureStub';

export const AppRoutes: React.FC = () => {
  return (
    <Routes>
      {/* Root Direct */}
      <Route path="/" element={<Navigate to="/auth/login" replace />} />

      {/* Unprotected Auth Routes */}
      <Route element={<UnprotectedRoute />}>
        <Route path="/auth/login" element={<Login />} />
      </Route>

      {/* Protected Student Routes */}
      <Route element={<ProtectedRoute allowedRoles={['STUDENT']} />}>
        <Route element={<AppShell />}>
          <Route path="/student/dashboard" element={<StudentDashboard />} />
          <Route 
            path="/student/vocabulary" 
            element={<VocabularyPage />} 
          />
          <Route 
            path="/student/grammar" 
            element={<GrammarPage />} 
          />
          <Route 
            path="/student/practice/listening" 
            element={<FeatureStub featureName="Listening" tableName="listeningLessons" description="Interactive audio stream players with real-time word dictation input questions." />} 
          />
          <Route 
            path="/student/practice/reading" 
            element={<FeatureStub featureName="Reading" tableName="readingPassages" description="Dual split-screen panel showing customizable paragraph highlighting and margin side-notes." />} 
          />
          <Route 
            path="/student/practice/writing" 
            element={<FeatureStub featureName="Writing" tableName="writingTopics" description="Writing Task 1 & 2 simulator featuring live word trackers and automated AI rubric scoring." />} 
          />
          <Route 
            path="/student/practice/speaking" 
            element={<FeatureStub featureName="Speaking" tableName="speakingTopics" description="Real-time speaking audio capture engine integrating pronunciation analytics." />} 
          />
        </Route>
      </Route>

      {/* Protected Teacher Routes */}
      <Route element={<ProtectedRoute allowedRoles={['TEACHER']} />}>
        <Route element={<AppShell />}>
          <Route path="/teacher/dashboard" element={<TeacherDashboard />} />
          <Route 
            path="/teacher/grading/list" 
            element={<FeatureStub featureName="Grader Queue" tableName="testSubmissions" description="Review student essays and speaking recordings. Submit detailed band rubric feedback directly." />} 
          />
          <Route 
            path="/teacher/cohorts/list" 
            element={<FeatureStub featureName="Cohorts Management" tableName="users" description="Create student groups, review global cohort performance levels, and coordinate curriculum items." />} 
          />
        </Route>
      </Route>

      {/* Fallback to Login */}
      <Route path="*" element={<Navigate to="/auth/login" replace />} />
    </Routes>
  );
};
