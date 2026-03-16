
export interface Blocker {
  owner: string;
  issue: string;
  repeatedDays?: number;
}

export interface StandupInsights {
  summary: string;
  blockers: Blocker[];
  followUps: string[];
  health: 'Strong' | 'Attention needed';
  healthReason?: string;
}

export interface Participant {
  id: string;
  name: string;
  isCompleted: boolean;
  timeSpent?: number;
}

export interface StandupSession {
  isActive: boolean;
  startTime: number | null;
  currentTime: number;
  participants: Participant[];
  currentParticipantIndex: number;
  notes?: string;
}

export enum TimerState {
  IDLE = 'IDLE',
  RUNNING = 'RUNNING',
  PAUSED = 'PAUSED',
  ALARM_HALFWAY = 'ALARM_HALFWAY',
  ALARM_WRAPUP = 'ALARM_WRAPUP',
  FINISHED = 'FINISHED'
}
