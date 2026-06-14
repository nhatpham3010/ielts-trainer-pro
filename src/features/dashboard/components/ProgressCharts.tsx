// src/features/dashboard/components/ProgressCharts.tsx
import React from 'react';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  RadialLinearScale,
  Filler,
  Tooltip,
  Legend,
  ChartOptions
} from 'chart.js';
import { Line, Bar, Radar } from 'react-chartjs-2';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '../../../components/ui/Card';
import { useDashboardStore } from '../../../store/useDashboardStore';
import { weeklyStudyHours, ieltsPredictionTrend, skillComparison } from './mockData';

// Register Chart.js elements
ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  RadialLinearScale,
  Filler,
  Tooltip,
  Legend
);

export const ProgressCharts: React.FC = () => {
  const { theme } = useDashboardStore();
  const isDark = theme === 'dark';

  // Dynamic Theme styling configs
  const textColor = isDark ? '#94A3B8' : '#64748B';
  const gridColor = isDark ? 'rgba(255, 255, 255, 0.08)' : 'rgba(226, 232, 240, 0.6)';
  const primaryColor = '#0B57D0';
  const secondaryColor = '#4A90E2';
  const accentColor = '#38BDF8';

  // 1. Line Chart: IELTS Band Prediction
  const lineData = {
    labels: ieltsPredictionTrend.map(d => d.label),
    datasets: [
      {
        label: 'Overall Band Score',
        data: ieltsPredictionTrend.map(d => d.value),
        borderColor: primaryColor,
        backgroundColor: 'rgba(11, 87, 208, 0.05)',
        tension: 0.35,
        fill: true,
        pointBackgroundColor: primaryColor,
        pointBorderColor: '#fff',
        pointHoverRadius: 6,
      }
    ]
  };

  const lineOptions: ChartOptions<'line'> = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: { display: false },
      tooltip: {
        callbacks: {
          label: (context) => `Band Score: ${context.parsed.y !== null && context.parsed.y !== undefined ? context.parsed.y.toFixed(1) : ''}`
        }
      }
    },
    scales: {
      y: {
        min: 4.0,
        max: 9.0,
        grid: { color: gridColor },
        ticks: { color: textColor, stepSize: 1.0 }
      },
      x: {
        grid: { display: false },
        ticks: { color: textColor }
      }
    }
  };

  // 2. Bar Chart: Daily Study Hours
  const barData = {
    labels: weeklyStudyHours.map(d => d.label),
    datasets: [
      {
        label: 'Minutes Studied',
        data: weeklyStudyHours.map(d => d.value),
        backgroundColor: isDark ? 'rgba(56, 189, 248, 0.85)' : 'rgba(11, 87, 208, 0.85)',
        borderRadius: 4,
        hoverBackgroundColor: isDark ? '#38BDF8' : '#0B57D0',
      }
    ]
  };

  const barOptions: ChartOptions<'bar'> = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: { display: false },
    },
    scales: {
      y: {
        min: 0,
        grid: { color: gridColor },
        ticks: { color: textColor }
      },
      x: {
        grid: { display: false },
        ticks: { color: textColor }
      }
    }
  };

  // 3. Radar Chart: Skill Comparison
  const radarData = {
    labels: skillComparison.labels,
    datasets: [
      {
        label: 'Current Score',
        data: skillComparison.current,
        borderColor: secondaryColor,
        backgroundColor: 'rgba(74, 144, 226, 0.15)',
        pointBackgroundColor: secondaryColor,
        fill: true
      },
      {
        label: 'Target Score',
        data: skillComparison.target,
        borderColor: accentColor,
        backgroundColor: 'rgba(56, 189, 248, 0.1)',
        pointBackgroundColor: accentColor,
        borderDash: [4, 4],
        fill: true
      }
    ]
  };

  const radarOptions: ChartOptions<'radar'> = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        labels: { color: textColor, font: { size: 10 } }
      }
    },
    scales: {
      r: {
        min: 4.0,
        max: 9.0,
        grid: { color: gridColor },
        angleLines: { color: gridColor },
        pointLabels: {
          color: textColor,
          font: { size: 11, weight: 'bold' }
        },
        ticks: {
          display: false,
          stepSize: 1.0
        }
      }
    }
  };

  return (
    <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
      {/* IELTS Band Trend */}
      <Card className="flex flex-col h-96">
        <CardHeader className="pb-2">
          <CardTitle className="text-base font-bold">Band Prediction Trend</CardTitle>
          <CardDescription>Overall estimation computed over 6 weeks</CardDescription>
        </CardHeader>
        <CardContent className="flex-1 min-h-0 relative p-4">
          <Line data={lineData} options={lineOptions} />
        </CardContent>
      </Card>

      {/* Weekly Study Time */}
      <Card className="flex flex-col h-96">
        <CardHeader className="pb-2">
          <CardTitle className="text-base font-bold">Study Time (Minutes)</CardTitle>
          <CardDescription>Daily learning contribution logged this week</CardDescription>
        </CardHeader>
        <CardContent className="flex-1 min-h-0 relative p-4">
          <Bar data={barData} options={barOptions} />
        </CardContent>
      </Card>

      {/* Skill Band Comparison */}
      <Card className="flex flex-col h-96 md:col-span-2 lg:col-span-1">
        <CardHeader className="pb-2">
          <CardTitle className="text-base font-bold">Skill Comparison</CardTitle>
          <CardDescription>Current mock scores vs target scores</CardDescription>
        </CardHeader>
        <CardContent className="flex-1 min-h-0 relative p-4">
          <Radar data={radarData} options={radarOptions} />
        </CardContent>
      </Card>
    </div>
  );
};
