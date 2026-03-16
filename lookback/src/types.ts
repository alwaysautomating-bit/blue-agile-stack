export type FeedbackType = 'start' | 'stop' | 'continue';

export interface FeedbackItem {
  id: string;
  type: FeedbackType;
  content: string;
  votes: number;
  sentiment?: 'positive' | 'neutral' | 'negative';
}

export interface ActionItem {
  id: string;
  content: string;
  status: 'pending' | 'in-progress' | 'completed';
  owner?: string;
  dueDate?: string;
}

export interface Retrospective {
  id: string;
  sprintName: string;
  date: string;
  status: 'active' | 'completed';
  feedback: FeedbackItem[];
  actionItems: ActionItem[];
  sentimentScore: number; // 1-5 scale
  participationRate: number; // percentage
}

export interface TeamStats {
  averageSentiment: number;
  actionItemCompletionRate: number;
  totalRetros: number;
}
