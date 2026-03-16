
import React, { useState } from 'react';
import { HistoricalSprint, CurrentSprint } from '../types';

interface DataFormProps {
  currentSprint: CurrentSprint;
  historicalSprints: HistoricalSprint[];
  onUpdateCurrent: (sprint: CurrentSprint) => void;
  onAddHistorical: (sprint: HistoricalSprint) => void;
  onDeleteHistorical: (id: string) => void;
}

export const DataForm: React.FC<DataFormProps> = ({ 
  currentSprint, 
  historicalSprints, 
  onUpdateCurrent, 
  onAddHistorical,
  onDeleteHistorical
}) => {
  const [newPoints, setNewPoints] = useState<string>('');
  const [histName, setHistName] = useState('');
  const [histPlanned, setHistPlanned] = useState('');
  const [histCompleted, setHistCompleted] = useState('');

  const handleAddBurn = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newPoints) return;
    
    const day = currentSprint.dailyBurn.length;
    if (day > currentSprint.durationDays) return;

    onUpdateCurrent({
      ...currentSprint,
      dailyBurn: [...currentSprint.dailyBurn, { day, pointsRemaining: parseInt(newPoints) }]
    });
    setNewPoints('');
  };

  const handleAddHistorical = (e: React.FormEvent) => {
    e.preventDefault();
    if (!histName || !histPlanned || !histCompleted) return;

    onAddHistorical({
      id: Math.random().toString(36).substr(2, 9),
      name: histName,
      pointsPlanned: parseInt(histPlanned),
      pointsCompleted: parseInt(histCompleted)
    });
    setHistName('');
    setHistPlanned('');
    setHistCompleted('');
  };

  return (
    <div className="space-y-8">
      <div>
        <h4 className="text-[10px] font-bold text-slate-600 uppercase tracking-[0.2em] mb-4">Sprint Logging</h4>
        <form onSubmit={handleAddBurn} className="space-y-4">
          <div className="flex flex-col gap-1.5">
            <label className="text-[10px] text-slate-500 uppercase tracking-widest">Day {currentSprint.dailyBurn.length} - Pts Remaining</label>
            <div className="flex gap-2">
              <input 
                type="number"
                value={newPoints}
                onChange={(e) => setNewPoints(e.target.value)}
                placeholder="pts"
                className="bg-black border border-slate-900 rounded px-3 py-2 text-sm text-white focus:border-lime-400 outline-none w-full transition-colors"
              />
              <button 
                type="submit"
                className="bg-lime-400 hover:bg-white text-black text-[10px] font-black uppercase px-4 py-2 rounded transition-colors"
              >
                Log
              </button>
            </div>
          </div>
        </form>
      </div>

      <div className="pt-6 border-t border-slate-900">
        <h4 className="text-[10px] font-bold text-slate-600 uppercase tracking-[0.2em] mb-4">Historical Record</h4>
        <div className="max-h-48 overflow-y-auto space-y-1.5 mb-4 pr-2 custom-scrollbar">
          {historicalSprints.map(s => (
            <div key={s.id} className="flex justify-between items-center text-[10px] bg-black p-2 rounded border border-slate-900">
              <span className="text-slate-300 font-medium uppercase tracking-tight">{s.name}</span>
              <div className="flex gap-3 items-center">
                <span className="text-slate-500">{s.pointsCompleted} / {s.pointsPlanned} pts</span>
                <button onClick={() => onDeleteHistorical(s.id)} className="text-slate-700 hover:text-red-500 transition-colors">
                  <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                  </svg>
                </button>
              </div>
            </div>
          ))}
        </div>

        <form onSubmit={handleAddHistorical} className="grid grid-cols-2 gap-2">
          <input 
            type="text" 
            placeholder="Sprint Name"
            value={histName}
            onChange={e => setHistName(e.target.value)}
            className="col-span-2 bg-black border border-slate-900 rounded px-3 py-2 text-sm text-white focus:border-lime-400 outline-none transition-colors"
          />
          <input 
            type="number" 
            placeholder="Planned"
            value={histPlanned}
            onChange={e => setHistPlanned(e.target.value)}
            className="bg-black border border-slate-900 rounded px-3 py-2 text-sm text-white focus:border-lime-400 outline-none transition-colors"
          />
          <input 
            type="number" 
            placeholder="Completed"
            value={histCompleted}
            onChange={e => setHistCompleted(e.target.value)}
            className="bg-black border border-slate-900 rounded px-3 py-2 text-sm text-white focus:border-lime-400 outline-none transition-colors"
          />
          <button 
            type="submit"
            className="col-span-2 bg-slate-900 hover:bg-white hover:text-black text-slate-400 text-[10px] font-black uppercase py-2 rounded border border-slate-800 transition-all mt-2"
          >
            Add Record
          </button>
        </form>
      </div>
    </div>
  );
};
