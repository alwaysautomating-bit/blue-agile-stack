
import { useMemo } from 'react';
import type { FC } from 'react';
import { TimerState } from '../types';

interface TimerDisplayProps {
  secondsRemaining: number;
  totalSeconds: number;
  state: TimerState;
}

const FlipCard: FC<{ value: string; label: string }> = ({ value, label }) => {
  return (
    <div className="flex flex-col items-center gap-2">
      <div className="relative flex flex-col">
        {/* Top Half */}
        <div className="w-20 h-12 md:w-24 md:h-16 bg-slate-900 rounded-t-xl border-t border-x border-slate-800 flex items-end justify-center overflow-hidden">
          <span className="text-4xl md:text-6xl font-bold text-slate-100 translate-y-1/2 leading-none">
            {value}
          </span>
        </div>
        {/* Divider */}
        <div className="absolute top-1/2 left-0 w-full h-[2px] bg-black/40 z-10 shadow-sm"></div>
        {/* Bottom Half */}
        <div className="w-20 h-12 md:w-24 md:h-16 bg-slate-900 rounded-b-xl border-b border-x border-slate-800 flex items-start justify-center overflow-hidden">
          <span className="text-4xl md:text-6xl font-bold text-slate-100 -translate-y-1/2 leading-none">
            {value}
          </span>
        </div>
        {/* Side Notches */}
        <div className="absolute top-1/2 -left-1 -translate-y-1/2 w-2 h-2 bg-slate-950 rounded-full z-20"></div>
        <div className="absolute top-1/2 -right-1 -translate-y-1/2 w-2 h-2 bg-slate-950 rounded-full z-20"></div>
      </div>
      <span className="text-[10px] uppercase tracking-[0.3em] text-slate-600 font-bold">{label}</span>
    </div>
  );
};

const TimerDisplay: FC<TimerDisplayProps> = ({ secondsRemaining, totalSeconds, state }) => {
  const mins = Math.floor(secondsRemaining / 60).toString().padStart(2, '0');
  const secs = (secondsRemaining % 60).toString().padStart(2, '0');

  const percentage = (secondsRemaining / totalSeconds) * 100;
  const radius = 135;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (percentage / 100) * circumference;

  const colorClass = useMemo(() => {
    const ratio = secondsRemaining / totalSeconds;
    if (ratio <= 0.2) return 'text-amber-400 stroke-amber-400';
    if (ratio <= 0.5) return 'text-blue-300 stroke-blue-300';
    return 'text-slate-100 stroke-blue-500';
  }, [secondsRemaining, totalSeconds]);

  return (
    <div className="relative flex items-center justify-center w-72 h-72 md:w-96 md:h-96 mx-auto">
      {/* Background Circle */}
      <svg className="absolute w-full h-full -rotate-90" viewBox="0 0 300 300">
        <circle
          cx="150"
          cy="150"
          r={radius}
          fill="transparent"
          stroke="currentColor"
          strokeWidth="4"
          className="text-slate-800/30"
        />
        {/* Progress Circle */}
        <circle
          cx="150"
          cy="150"
          r={radius}
          fill="transparent"
          stroke="currentColor"
          strokeWidth="4"
          strokeDasharray={circumference}
          style={{ strokeDashoffset: offset, transition: 'stroke-dashoffset 1s linear, stroke 0.5s ease' }}
          strokeLinecap="round"
          className={colorClass}
        />
      </svg>

      {/* Flip Clock Container */}
      <div className="absolute flex items-center gap-4">
        <FlipCard value={mins} label="Min" />
        <div className="flex flex-col gap-3 mb-6">
          <div className="w-2 h-2 bg-slate-700 rounded-full"></div>
          <div className="w-2 h-2 bg-slate-700 rounded-full"></div>
        </div>
        <FlipCard value={secs} label="Sec" />
      </div>

      {/* Pulsing Dot Alert */}
      {(state === TimerState.ALARM_HALFWAY || state === TimerState.ALARM_WRAPUP) && (
        <div className="absolute -top-4 animate-ping">
          <div className={`w-4 h-4 rounded-full ${state === TimerState.ALARM_WRAPUP ? 'bg-amber-500' : 'bg-blue-400'}`}></div>
        </div>
      )}
    </div>
  );
};

export default TimerDisplay;
