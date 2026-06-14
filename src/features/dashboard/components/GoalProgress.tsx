// src/features/dashboard/components/GoalProgress.tsx
import React, { useState } from 'react';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '../../../components/ui/Card';
import { Button } from '../../../components/ui/Button';
import { Clock, Check } from 'lucide-react';

interface GoalProgressProps {
  completedMinutes: number;
  targetMinutes: number;
  onLogMinutes: (mins: number) => void;
}

export const GoalProgress: React.FC<GoalProgressProps> = ({
  completedMinutes,
  targetMinutes,
  onLogMinutes
}) => {
  const [logging, setLogging] = useState(false);
  const percentage = Math.min(Math.round((completedMinutes / targetMinutes) * 100), 100);
  
  // SVG circular properties
  const radius = 50;
  const strokeWidth = 8;
  const normalizedRadius = radius - strokeWidth * 2;
  const circumference = normalizedRadius * 2 * Math.PI;
  const strokeDashoffset = circumference - (percentage / 100) * circumference;

  const handleLog = async (mins: number) => {
    setLogging(true);
    await onLogMinutes(mins);
    setLogging(false);
  };

  const isCompleted = completedMinutes >= targetMinutes;

  return (
    <Card className="flex flex-col h-full">
      <CardHeader className="pb-2">
        <CardTitle className="text-base font-bold flex items-center space-x-2">
          <Clock className="h-4 w-4 text-primary" />
          <span>Daily study goal</span>
        </CardTitle>
        <CardDescription className="text-xs text-slate-700 dark:text-slate-300">Target of {targetMinutes} minutes per day</CardDescription>
      </CardHeader>
      
      <CardContent className="flex flex-col items-center justify-center flex-1 space-y-4 pt-2">
        {/* Radial Progress Ring */}
        <div className="relative flex items-center justify-center">
          <svg
            height={radius * 2}
            width={radius * 2}
            className="transform -rotate-90"
          >
            {/* Background Ring */}
            <circle
              stroke="rgba(226, 232, 240, 0.5)"
              fill="transparent"
              strokeWidth={strokeWidth}
              r={normalizedRadius}
              cx={radius}
              cy={radius}
            />
            {/* Foreground Ring */}
            <circle
              stroke="hsl(var(--primary))"
              fill="transparent"
              strokeWidth={strokeWidth}
              strokeDasharray={circumference + ' ' + circumference}
              style={{ strokeDashoffset, transition: 'stroke-dashoffset 0.5s ease-in-out' }}
              strokeLinecap="round"
              r={normalizedRadius}
              cx={radius}
              cy={radius}
            />
          </svg>
          
          {/* Central Label */}
          <div className="absolute flex flex-col items-center justify-center text-center">
            {isCompleted ? (
              <div className="h-9 w-9 rounded-full bg-emerald-500 text-white flex items-center justify-center shadow-sm">
                <Check className="h-5 w-5" />
              </div>
            ) : (
              <>
                <span className="text-xl font-bold font-sans text-slate-800 dark:text-slate-100">{percentage}%</span>
                <span className="text-[10px] text-slate-600 dark:text-slate-300 font-semibold uppercase">Done</span>
              </>
            )}
          </div>
        </div>

        {/* Study summary */}
        <div className="text-center">
          <p className="text-sm font-semibold text-slate-700 dark:text-slate-200">
            {completedMinutes} of {targetMinutes} minutes logged
          </p>
          {isCompleted && (
            <p className="text-xs text-emerald-600 font-bold mt-1">Goal achieved today! 🎉</p>
          )}
        </div>

        {/* Interactive Logger Action Buttons */}
        <div className="grid grid-cols-3 gap-2 w-full pt-2">
          <Button
            size="sm"
            variant="outline"
            onClick={() => handleLog(10)}
            disabled={logging}
            className="text-xs h-8"
          >
            +10m
          </Button>
          <Button
            size="sm"
            variant="outline"
            onClick={() => handleLog(25)}
            disabled={logging}
            className="text-xs h-8"
          >
            +25m
          </Button>
          <Button
            size="sm"
            variant="outline"
            onClick={() => handleLog(45)}
            disabled={logging}
            className="text-xs h-8"
          >
            +45m
          </Button>
        </div>
      </CardContent>
    </Card>
  );
};
