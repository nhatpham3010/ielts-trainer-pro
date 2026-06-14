// src/features/dashboard/components/mockData.ts

export interface ChartDataPoint {
  label: string;
  value: number;
}

export const weeklyStudyHours = [
  { label: 'Mon', value: 45 },
  { label: 'Tue', value: 30 },
  { label: 'Wed', value: 60 },
  { label: 'Thu', value: 15 },
  { label: 'Fri', value: 45 },
  { label: 'Sat', value: 90 },
  { label: 'Sun', value: 30 },
];

export const ieltsPredictionTrend = [
  { label: 'Week 1', value: 6.0 },
  { label: 'Week 2', value: 6.0 },
  { label: 'Week 3', value: 6.5 },
  { label: 'Week 4', value: 6.5 },
  { label: 'Week 5', value: 7.0 },
  { label: 'Week 6', value: 7.0 },
];

export const skillComparison = {
  labels: ['Listening', 'Reading', 'Writing', 'Speaking'],
  current: [7.5, 7.0, 6.5, 7.0],
  target: [8.0, 8.0, 7.0, 7.5],
};
