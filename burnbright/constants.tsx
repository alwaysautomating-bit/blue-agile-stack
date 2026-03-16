
import React from 'react';
import { HistoricalSprint, CurrentSprint } from './types';

export const INITIAL_HISTORICAL_DATA: HistoricalSprint[] = [
  { id: 's1', name: 'Sprint 1', pointsPlanned: 40, pointsCompleted: 38 },
  { id: 's2', name: 'Sprint 2', pointsPlanned: 42, pointsCompleted: 44 },
  { id: 's3', name: 'Sprint 3', pointsPlanned: 45, pointsCompleted: 42 },
  { id: 's4', name: 'Sprint 4', pointsPlanned: 44, pointsCompleted: 43 },
];

export const INITIAL_CURRENT_SPRINT: CurrentSprint = {
  id: 's5',
  totalPoints: 48,
  durationDays: 10,
  dailyBurn: [
    { day: 0, pointsRemaining: 48 },
    { day: 1, pointsRemaining: 45 },
    { day: 2, pointsRemaining: 42 },
    { day: 3, pointsRemaining: 38 },
    { day: 4, pointsRemaining: 30 },
  ],
};

export const COLORS = {
  primary: '#a3e635', // Chartreuse (Lime 400)
  secondary: '#ffffff', // Pure White
  accent: '#38bdf8', // Sky Blue (Minimal Pop)
  neutral: '#64748b',
  danger: '#ef4444',
  success: '#a3e635',
};

export const Icons = {
  Pulse: () => (
    <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
    </svg>
  ),
  History: () => (
    <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
    </svg>
  ),
  Trend: () => (
    <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 12l3-3 3 3 4-4M8 21l4-4 4 4M3 4h18M4 4h16v12a1 1 0 01-1 1H5a1 1 0 01-1-1V4z" />
    </svg>
  ),
};
