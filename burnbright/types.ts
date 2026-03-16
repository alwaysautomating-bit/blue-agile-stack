
export interface HistoricalSprint {
  id: string;
  name: string;
  pointsPlanned: number;
  pointsCompleted: number;
}

export interface DailyBurn {
  day: number;
  pointsRemaining: number;
}

export interface CurrentSprint {
  id: string;
  totalPoints: number;
  durationDays: number;
  dailyBurn: DailyBurn[];
}

export interface PredictionResult {
  estimatedCompletionDay: number;
  confidence: number;
  analysis: string;
  recommendation: string;
}

export interface AppState {
  historicalSprints: HistoricalSprint[];
  currentSprint: CurrentSprint;
  isAnalyzing: boolean;
  prediction?: PredictionResult;
}
