// src/features/dashboard/components/BandPredictor.tsx
import React from 'react';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '../../../components/ui/Card';
import { Award, Compass, TrendingUp, Hourglass } from 'lucide-react';

interface BandPredictorProps {
  currentBand: number;
  targetBand: number;
}

export const BandPredictor: React.FC<BandPredictorProps> = ({
  currentBand,
  targetBand
}) => {
  const bandGap = Math.max(0, targetBand - currentBand);
  
  // Dynamic study hours approximation: IELTS suggests ~150 hours of structured prep to increase by 1.0 band.
  // So a gap of 0.5 is ~75 hours, gap of 1.0 is ~150 hours, etc.
  const hoursRemaining = Math.round(bandGap * 150);

  return (
    <Card className="flex flex-col h-full bg-gradient-to-br from-white to-slate-50/50 dark:from-slate-900 dark:to-slate-900/40 border-slate-200/80 shadow-sm">
      <CardHeader className="pb-2">
        <CardTitle className="text-base font-bold flex items-center space-x-2">
          <Award className="h-4 w-4 text-primary" />
          <span>IELTS Band Predictor</span>
        </CardTitle>
        <CardDescription className="text-xs text-slate-700 dark:text-slate-300">Estimate gap margins and timelines</CardDescription>
      </CardHeader>
      
      <CardContent className="flex flex-col justify-between flex-1 pt-2 space-y-4">
        {/* Core Bands Side by Side */}
        <div className="grid grid-cols-2 gap-4 border-b border-slate-100 dark:border-slate-800 pb-3">
          <div className="space-y-1">
            <span className="text-[10px] font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider">Current Estimated</span>
            <div className="text-2xl font-extrabold text-slate-800 dark:text-slate-100 font-sans">
              Band {currentBand.toFixed(1)}
            </div>
          </div>
          <div className="space-y-1 text-right">
            <span className="text-[10px] font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider">Target Objective</span>
            <div className="text-2xl font-extrabold text-primary font-sans">
              Band {targetBand.toFixed(1)}
            </div>
          </div>
        </div>

        {/* Gap & Study Estimation Info Row */}
        <div className="space-y-3 flex-1 justify-center flex flex-col">
          {/* Band Gap */}
          <div className="flex items-center justify-between text-sm">
            <div className="flex items-center space-x-2 text-slate-700 dark:text-slate-200 font-medium">
              <TrendingUp className="h-4 w-4 text-slate-700 dark:text-slate-300" />
              <span>Target Score Gap</span>
            </div>
            <span className={`font-bold ${bandGap > 0 ? 'text-amber-700 dark:text-amber-400' : 'text-emerald-700 dark:text-emerald-400'}`}>
              {bandGap > 0 ? `+${bandGap.toFixed(1)} Band` : 'Completed'}
            </span>
          </div>

          {/* Remaining Hours */}
          <div className="flex items-center justify-between text-sm">
            <div className="flex items-center space-x-2 text-slate-700 dark:text-slate-200 font-medium">
              <Hourglass className="h-4 w-4 text-slate-700 dark:text-slate-300" />
              <span>Estimated Practice Need</span>
            </div>
            <span className="font-bold text-slate-800 dark:text-slate-100">
              ~{hoursRemaining} Hours
            </span>
          </div>
        </div>

        {/* Motivational sub-text block */}
        <div className="rounded-lg bg-blue-50/50 dark:bg-blue-950/20 border border-blue-100/30 p-2.5 text-[10px] leading-relaxed text-slate-600 dark:text-slate-300 font-medium">
          {bandGap > 0 ? (
            <p>
              💡 **Study Tip:** Focus on improving your Writing & Speaking. An increase of 0.5 in these modules will close your remaining score gap quickly.
            </p>
          ) : (
            <p>
              🎉 **Excellent work!** Your estimated scores meet your target objective. Take a timed full mock test to validate your local prep scores.
            </p>
          )}
        </div>
      </CardContent>
    </Card>
  );
};
