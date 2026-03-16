
import React from 'react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { CurrentSprint } from '../types';
import { COLORS } from '../constants';

interface BurndownChartProps {
  data: CurrentSprint;
}

export const BurndownChart: React.FC<BurndownChartProps> = ({ data }) => {
  const idealPoints = Array.from({ length: data.durationDays + 1 }, (_, i) => ({
    day: i,
    ideal: Number((data.totalPoints - (data.totalPoints / data.durationDays) * i).toFixed(1)),
  }));

  const chartData = idealPoints.map(point => {
    const actual = data.dailyBurn.find(d => d.day === point.day);
    return {
      ...point,
      actual: actual ? actual.pointsRemaining : undefined
    };
  });

  return (
    <div className="h-80 w-full">
       <div className="flex justify-between items-center mb-4">
        <span className="text-xs text-slate-500 uppercase tracking-widest font-medium">Sprint Burndown</span>
        <div className="flex gap-4">
           <div className="flex items-center gap-1.5">
             <div className="w-2 h-0.5 bg-slate-700"></div>
             <span className="text-[10px] text-slate-500 uppercase">Ideal</span>
           </div>
           <div className="flex items-center gap-1.5">
             <div className="w-2 h-2 rounded-full bg-lime-400"></div>
             <span className="text-[10px] text-slate-300 uppercase">Actual</span>
           </div>
        </div>
      </div>
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={chartData} margin={{ top: 5, right: 10, left: -20, bottom: 0 }}>
          <CartesianGrid strokeDasharray="2 2" vertical={false} stroke="#111827" />
          <XAxis 
            dataKey="day" 
            axisLine={false} 
            tickLine={false} 
            tick={{ fill: '#4b5563', fontSize: 11 }} 
          />
          <YAxis 
            axisLine={false} 
            tickLine={false} 
            tick={{ fill: '#4b5563', fontSize: 11 }} 
          />
          <Tooltip 
            contentStyle={{ backgroundColor: '#000', border: '1px solid #1f2937', borderRadius: '4px', color: '#fff' }}
          />
          <Line 
            type="monotone" 
            dataKey="ideal" 
            stroke="#1f2937" 
            strokeDasharray="4 4" 
            dot={false} 
            strokeWidth={1}
            name="Ideal"
          />
          <Line 
            type="stepAfter" 
            dataKey="actual" 
            stroke={COLORS.primary} 
            strokeWidth={3} 
            dot={{ r: 3, fill: '#000', stroke: COLORS.primary, strokeWidth: 2 }}
            activeDot={{ r: 5, fill: COLORS.primary }}
            name="Remaining"
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
};
