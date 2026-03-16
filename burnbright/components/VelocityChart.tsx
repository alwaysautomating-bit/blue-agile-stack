
import React from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell } from 'recharts';
import { HistoricalSprint } from '../types';
import { COLORS } from '../constants';

interface VelocityChartProps {
  data: HistoricalSprint[];
}

export const VelocityChart: React.FC<VelocityChartProps> = ({ data }) => {
  const averageVelocity = data.length > 0 
    ? Math.round(data.reduce((acc, s) => acc + s.pointsCompleted, 0) / data.length)
    : 0;

  return (
    <div className="h-64 w-full">
      <div className="flex justify-between items-center mb-4">
        <span className="text-xs text-slate-500 uppercase tracking-widest font-medium">Historical Velocity</span>
        <span className="text-xs font-medium text-lime-400">Avg: {averageVelocity}pts</span>
      </div>
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} margin={{ top: 5, right: 5, left: -20, bottom: 0 }}>
          <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#111827" />
          <XAxis 
            dataKey="name" 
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
            cursor={{ fill: '#111827' }}
            contentStyle={{ backgroundColor: '#000', border: '1px solid #1f2937', borderRadius: '4px', color: '#fff' }}
          />
          <Bar dataKey="pointsCompleted" radius={[2, 2, 0, 0]}>
            {data.map((entry, index) => (
              <Cell key={`cell-${index}`} fill={COLORS.primary} fillOpacity={0.9} />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
};
