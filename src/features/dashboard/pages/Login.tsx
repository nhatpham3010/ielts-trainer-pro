// src/features/dashboard/pages/Login.tsx
import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuthStore } from '../../../store/useAuthStore';
import { Button } from '../../../components/ui/Button';
import { Select } from '../../../components/ui/Select';
import { Card, CardHeader, CardContent, CardTitle, CardDescription } from '../../../components/ui/Card';
import { UserRole } from '../../../types';

export const Login: React.FC = () => {
  const [email, setEmail] = useState('student@ielts.com');
  const [role, setRole] = useState<UserRole>('STUDENT');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState('');
  const { login } = useAuthStore();
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setIsSubmitting(true);

    if (!email) {
      setError('Please provide a valid email address.');
      setIsSubmitting(false);
      return;
    }

    const success = await login(email, role);
    setIsSubmitting(false);

    if (success) {
      if (role === 'STUDENT') {
        navigate('/student/dashboard');
      } else {
        navigate('/teacher/dashboard');
      }
    } else {
      setError('Login failed. Please check your local database connection.');
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-slate-50 px-4">
      <div className="w-full max-w-md">
        <div className="flex flex-col items-center space-y-2 mb-8">
          <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-primary text-white font-bold text-2xl shadow-premium">
            IP
          </div>
          <h1 className="font-sans text-2xl font-extrabold tracking-tight text-slate-900">
            IELTS <span className="text-primary">Trainer Pro</span>
          </h1>
          <p className="text-sm text-slate-500 font-medium">Cambridge-Inspired Local-First Learning</p>
        </div>

        <Card className="border border-slate-200/80 shadow-premium">
          <CardHeader className="space-y-1">
            <CardTitle className="text-xl font-bold">Sign In</CardTitle>
            <CardDescription>
              Select your practice profile to log in locally.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-4">
              {error && (
                <div className="rounded-lg bg-red-50 border border-red-100 p-3 text-xs font-semibold text-red-600">
                  {error}
                </div>
              )}
              
              <div className="flex flex-col space-y-1.5">
                <label className="text-xs font-semibold text-slate-700 tracking-wide uppercase">
                  Email Address
                </label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="flex h-10 w-full rounded-md border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 ring-offset-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2"
                  placeholder="e.g. student@ielts.com"
                  required
                />
              </div>

              <Select
                label="Practice Profile / Role"
                value={role}
                onChange={(e) => setRole(e.target.value as UserRole)}
              >
                <option value="STUDENT">IELTS Student (Full Sandbox Prep)</option>
                <option value="TEACHER">IELTS Teacher / Grader View</option>
              </Select>

              <Button type="submit" className="w-full h-11 text-sm font-semibold mt-2" disabled={isSubmitting}>
                {isSubmitting ? 'Entering sandbox...' : 'Launch Application'}
              </Button>
            </form>
          </CardContent>
        </Card>
        
        <div className="mt-6 text-center text-xs text-slate-400">
          Built with React, Vite, and Dexie Local IndexedDB storage.
        </div>
      </div>
    </div>
  );
};
