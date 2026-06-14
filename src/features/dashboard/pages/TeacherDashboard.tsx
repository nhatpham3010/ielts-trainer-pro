// src/features/dashboard/pages/TeacherDashboard.tsx
import React, { useState, useEffect } from 'react';
import { 
  Users, 
  FileCheck, 
  Clock, 
  ClipboardList, 
  Award,
  ChevronRight
} from 'lucide-react';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '../../../components/ui/Card';
import { Button } from '../../../components/ui/Button';
import { db } from '../../../config/db';

export const TeacherDashboard: React.FC = () => {
  const [activeStudents, setActiveStudents] = useState(0);
  const [pendingGrading, setPendingGrading] = useState(0);

  useEffect(() => {
    const fetchTeacherStats = async () => {
      try {
        const studentCount = await db.users.where('role').equals('STUDENT').count();
        setActiveStudents(studentCount);
        // We simulate some grading counts
        setPendingGrading(2);
      } catch (err) {
        console.error("Failed to load local DB data:", err);
      }
    };
    fetchTeacherStats();
  }, []);

  const gradingQueue = [
    { id: 'sub-1', student: 'Alex Smith', task: 'Writing Task 2', topic: 'Education vs Practical Skills', status: 'Pending Review', date: '2026-06-05' },
    { id: 'sub-2', student: 'Sarah Connor', task: 'Speaking Cue Card', topic: 'Describe a Book', status: 'Pending Review', date: '2026-06-04' }
  ];

  const cohorts = [
    { id: 'cohort-1', name: 'Academic Intensive - June', size: 14, avgBand: '6.8' },
    { id: 'cohort-2', name: 'General Training - Evening', size: 8, avgBand: '6.2' }
  ];

  return (
    <div className="space-y-6">
      {/* Top Banner */}
      <div className="rounded-2xl bg-gradient-to-r from-blue-700 to-indigo-600 p-6 text-white shadow-premium">
        <h2 className="text-xl font-bold font-sans md:text-2xl">
          Teacher Evaluation & Feedback Sandbox
        </h2>
        <p className="text-blue-100 text-sm mt-1 max-w-lg">
          Monitor your classes, check active speaking/writing queues, and apply grading rubrics locally.
        </p>
      </div>

      {/* Stats Cards Grid */}
      <div className="grid gap-4 sm:grid-cols-3">
        <Card className="p-5 flex items-center space-x-4">
          <div className="h-10 w-10 rounded-lg bg-blue-50 text-primary flex items-center justify-center font-semibold">
            <Users className="h-5 w-5" />
          </div>
          <div>
            <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Active Students</p>
            <p className="text-xl font-bold text-slate-800">{activeStudents} Enrolled</p>
          </div>
        </Card>

        <Card className="p-5 flex items-center space-x-4">
          <div className="h-10 w-10 rounded-lg bg-yellow-50 text-yellow-700 flex items-center justify-center font-semibold">
            <Clock className="h-5 w-5" />
          </div>
          <div>
            <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Pending Evaluation</p>
            <p className="text-xl font-bold text-slate-800">{pendingGrading} Items</p>
          </div>
        </Card>

        <Card className="p-5 flex items-center space-x-4">
          <div className="h-10 w-10 rounded-lg bg-green-50 text-emerald-700 flex items-center justify-center font-semibold">
            <FileCheck className="h-5 w-5" />
          </div>
          <div>
            <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Graded This Week</p>
            <p className="text-xl font-bold text-slate-800">12 Completed</p>
          </div>
        </Card>
      </div>

      {/* Grid: Grading Queue & Cohort Metrics */}
      <div className="grid gap-6 md:grid-cols-3">
        {/* Left 2 Cols: Grading Queue */}
        <div className="md:col-span-2 space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Grading Queue</CardTitle>
              <CardDescription>Submissions requiring IELTS assessment evaluation.</CardDescription>
            </CardHeader>
            <CardContent className="divide-y divide-slate-100">
              {gradingQueue.map((item) => (
                <div key={item.id} className="flex items-center justify-between py-4 first:pt-0 last:pb-0">
                  <div className="space-y-1">
                    <p className="font-semibold text-sm text-slate-800">{item.student}</p>
                    <div className="flex items-center space-x-2 text-xs text-slate-400">
                      <span>{item.task}</span>
                      <span>•</span>
                      <span className="truncate max-w-[200px]">{item.topic}</span>
                    </div>
                  </div>
                  <div className="flex items-center space-x-3">
                    <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-yellow-50 border border-yellow-100 text-yellow-700">
                      {item.status}
                    </span>
                    <Button size="sm" variant="outline" className="flex items-center space-x-1.5 text-xs">
                      <span>Evaluate</span>
                      <ChevronRight className="h-3 w-3" />
                    </Button>
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>
        </div>

        {/* Right 1 Col: Class Lists / Cohorts */}
        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Active Cohorts</CardTitle>
              <CardDescription>Average performance indices.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              {cohorts.map((cohort) => (
                <div key={cohort.id} className="p-3 border border-slate-100 rounded-lg flex justify-between items-center bg-slate-50/50">
                  <div className="space-y-1">
                    <p className="font-semibold text-xs text-slate-700 truncate max-w-[150px]">{cohort.name}</p>
                    <p className="text-[10px] text-slate-400">{cohort.size} active students</p>
                  </div>
                  <div className="text-right">
                    <span className="inline-flex items-center rounded-full bg-blue-50 px-2 py-0.5 text-[10px] font-bold text-blue-700 border border-blue-100">
                      Avg: {cohort.avgBand}
                    </span>
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
};
