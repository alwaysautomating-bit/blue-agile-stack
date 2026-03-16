
import React, { useState, useEffect, useCallback } from 'react';
import { Header, Container, Card } from './components/Layout';
import { VelocityChart } from './components/VelocityChart';
import { BurndownChart } from './components/BurndownChart';
import { InsightsPanel } from './components/InsightsPanel';
import { DataForm } from './components/DataForm';
import { INITIAL_HISTORICAL_DATA, INITIAL_CURRENT_SPRINT } from './constants';
import { HistoricalSprint, CurrentSprint, PredictionResult } from './types';
import { getSprintPrediction } from './services/geminiService';

const App: React.FC = () => {
  const [historicalSprints, setHistoricalSprints] = useState<HistoricalSprint[]>(INITIAL_HISTORICAL_DATA);
  const [currentSprint, setCurrentSprint] = useState<CurrentSprint>(INITIAL_CURRENT_SPRINT);
  const [prediction, setPrediction] = useState<PredictionResult | undefined>();
  const [isAnalyzing, setIsAnalyzing] = useState(false);

  const runAnalysis = useCallback(async () => {
    setIsAnalyzing(true);
    try {
      const result = await getSprintPrediction(historicalSprints, currentSprint);
      if (result) {
        setPrediction(result);
      }
    } catch (error) {
      console.error("Analysis failed", error);
    } finally {
      setIsAnalyzing(false);
    }
  }, [historicalSprints, currentSprint]);

  useEffect(() => {
    runAnalysis();
  }, []);

  const handleUpdateCurrent = (updated: CurrentSprint) => {
    setCurrentSprint(updated);
  };

  const handleAddHistorical = (sprint: HistoricalSprint) => {
    setHistoricalSprints(prev => [...prev, sprint]);
  };

  const handleDeleteHistorical = (id: string) => {
    setHistoricalSprints(prev => prev.filter(s => s.id !== id));
  };

  return (
    <div className="min-h-screen bg-black text-white selection:bg-lime-400/30">
      <Header />
      
      <Container>
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          
          <div className="lg:col-span-8 space-y-8">
            <Card title="Momentum Flow">
              <div className="grid grid-cols-1 gap-12">
                <BurndownChart data={currentSprint} />
                <div className="pt-8 border-t border-slate-900">
                  <VelocityChart data={historicalSprints} />
                </div>
              </div>
            </Card>

            <Card>
              <InsightsPanel 
                prediction={prediction} 
                isAnalyzing={isAnalyzing} 
                onRefresh={runAnalysis} 
              />
            </Card>
          </div>

          <div className="lg:col-span-4 space-y-8">
            <Card title="System Inputs">
              <DataForm 
                currentSprint={currentSprint}
                historicalSprints={historicalSprints}
                onUpdateCurrent={handleUpdateCurrent}
                onAddHistorical={handleAddHistorical}
                onDeleteHistorical={handleDeleteHistorical}
              />
            </Card>

            <div className="p-6 rounded-2xl border border-dashed border-slate-900 bg-slate-950/50">
              <h5 className="text-[10px] uppercase tracking-[0.2em] text-slate-600 font-black mb-3 italic">System Principle</h5>
              <p className="text-xs text-slate-500 leading-relaxed font-light">
                Continuity defines reliability. Minimal variance in historical velocity creates a calmer environment for long-term planning.
              </p>
            </div>
          </div>

        </div>
      </Container>

      <footer className="py-16 border-t border-slate-900 text-center bg-black">
        <div className="flex justify-center items-center gap-2 mb-4">
          <div className="w-1.5 h-1.5 bg-sky-400 rounded-full"></div>
          <span className="text-[10px] font-brand tracking-[0.3em] text-slate-600 uppercase font-bold">Blue Dot Technology</span>
        </div>
        <p className="text-[9px] text-slate-700 uppercase tracking-widest">Grounded. Calm. Practical.</p>
      </footer>
    </div>
  );
};

export default App;
