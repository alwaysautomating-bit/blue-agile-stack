
import React from 'react';
import { PredictionResult } from '../types';

interface InsightsPanelProps {
  prediction?: PredictionResult;
  isAnalyzing: boolean;
  onRefresh: () => void;
}

export const InsightsPanel: React.FC<InsightsPanelProps> = ({ prediction, isAnalyzing, onRefresh }) => {
  return (
    <div className="flex flex-col gap-6">
      <div className="flex justify-between items-center">
        <h3 className="font-brand text-lg font-medium text-white flex items-center gap-2">
          <span className="w-2 h-2 bg-lime-400 rounded-full"></span>
          Pulse & Prediction
        </h3>
        <button 
          onClick={onRefresh}
          disabled={isAnalyzing}
          className="text-[10px] uppercase tracking-widest text-lime-400 hover:text-white transition-colors flex items-center gap-2 disabled:opacity-50 font-bold"
        >
          {isAnalyzing ? 'Analyzing...' : 'Refresh Insights'}
        </button>
      </div>

      {!prediction && !isAnalyzing && (
        <div className="py-12 text-center text-slate-600 text-sm font-light italic">
          Awaiting system analysis...
        </div>
      )}

      {prediction && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="bg-black rounded-xl p-5 border border-slate-900">
             <div className="text-[10px] text-slate-600 uppercase tracking-widest mb-1 font-bold">Projected Finish</div>
             <div className="text-3xl font-brand font-bold text-white">Day {prediction.estimatedCompletionDay}</div>
             <div className="mt-2 text-xs text-slate-500 leading-relaxed font-light">
               Estimated completion based on current trajectory.
             </div>
          </div>

          <div className="bg-black rounded-xl p-5 border border-slate-900">
             <div className="text-[10px] text-slate-600 uppercase tracking-widest mb-1 font-bold">Confidence</div>
             <div className="flex items-end gap-2">
                <div className="text-3xl font-brand font-bold text-lime-400">{prediction.confidence}%</div>
                <div className="mb-1.5 h-1 w-24 bg-slate-900 rounded-full overflow-hidden">
                   <div 
                    className="h-full bg-lime-400 transition-all duration-1000" 
                    style={{ width: `${prediction.confidence}%` }}
                   ></div>
                </div>
             </div>
             <div className="mt-2 text-xs text-slate-500 leading-relaxed font-light">
               Reflects historical variance and recent stability.
             </div>
          </div>

          <div className="col-span-full bg-slate-950 rounded-xl p-5 border border-slate-900">
             <div className="text-[10px] text-lime-400 uppercase tracking-widest mb-2 font-bold">The Analysis</div>
             <p className="text-sm text-slate-300 leading-relaxed font-light italic">
               "{prediction.analysis}"
             </p>
          </div>

          <div className="col-span-full bg-white text-black rounded-xl p-5 border border-white">
             <div className="text-[10px] text-black/60 uppercase tracking-widest mb-2 font-black">Recommendation</div>
             <p className="text-sm font-medium leading-relaxed">
               {prediction.recommendation}
             </p>
          </div>
        </div>
      )}
    </div>
  );
};
