import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Plus, ThumbsUp, Sparkles, Trash2 } from 'lucide-react';
import { cn } from '@/lib/utils';
import { analyzeRetrospective } from '@/services/gemini';
import { FeedbackItem, FeedbackType } from '@/types';
import { v4 as uuidv4 } from 'uuid';

import { users } from '@/data/mockData';

const COLUMN_COLORS = {
  start: 'bg-green-50 border-green-200 text-green-900',
  stop: 'bg-red-50 border-red-200 text-red-900',
  continue: 'bg-gray-50 border-gray-200 text-gray-900',
};

const COLUMN_TITLES = {
  start: 'Start Doing',
  stop: 'Stop Doing',
  continue: 'Continue Doing',
};

const Retrospective: React.FC = () => {
  const [feedback, setFeedback] = useState<FeedbackItem[]>([
    { id: '1', type: 'start', content: 'Daily standups at 10am', votes: 2 },
    { id: '2', type: 'stop', content: 'Long meetings without agendas', votes: 5 },
    { id: '3', type: 'continue', content: 'Code reviews', votes: 3 },
  ]);
  const [actionItems, setActionItems] = useState<{ id: string; content: string; assignee: string | null }[]>([]);
  const [newActionContent, setNewActionContent] = useState('');
  const [newActionAssignee, setNewActionAssignee] = useState<string>('');
  
  const [newItemContent, setNewItemContent] = useState('');
  const [activeColumn, setActiveColumn] = useState<FeedbackType | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [aiInsights, setAiInsights] = useState<{ summary: string; sentiment: string; actionItems: string[] } | null>(null);

  const handleAddActionItem = () => {
    if (!newActionContent.trim()) return;
    setActionItems([
      ...actionItems,
      { id: uuidv4(), content: newActionContent, assignee: newActionAssignee || null }
    ]);
    setNewActionContent('');
    setNewActionAssignee('');
  };

  const handleAddItem = (type: FeedbackType) => {
    if (!newItemContent.trim()) return;
    const newItem: FeedbackItem = {
      id: uuidv4(),
      type,
      content: newItemContent,
      votes: 0,
    };
    setFeedback([...feedback, newItem]);
    setNewItemContent('');
    setActiveColumn(null);
  };

  const handleVote = (id: string) => {
    setFeedback(feedback.map(item => 
      item.id === id ? { ...item, votes: item.votes + 1 } : item
    ));
  };

  const handleDelete = (id: string) => {
    setFeedback(feedback.filter(item => item.id !== id));
  };

  const handleAnalyze = async () => {
    setIsAnalyzing(true);
    const insights = await analyzeRetrospective(feedback.map(f => ({ type: f.type, content: f.content })));
    setAiInsights(insights);
    setIsAnalyzing(false);
  };

  return (
    <div className="space-y-8 h-full flex flex-col">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-3xl font-bold tracking-tight">Sprint 5 Retrospective</h2>
          <p className="text-muted-foreground">Reflect on the past sprint and plan for the future.</p>
        </div>
        <div className="flex gap-2">
           <Button 
            variant="outline" 
            onClick={handleAnalyze} 
            disabled={isAnalyzing || feedback.length === 0}
            className="gap-2"
          >
            <Sparkles className="h-4 w-4 text-yellow-500" />
            {isAnalyzing ? 'Analyzing...' : 'AI Insights'}
          </Button>
          <Button>End Retrospective</Button>
        </div>
      </div>

      {aiInsights && (
        <Card className="bg-gradient-to-r from-orange-50 to-amber-50 border-orange-100">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-orange-900">
              <Sparkles className="h-5 w-5 text-orange-600" />
              AI Summary
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <h4 className="font-semibold text-sm text-orange-800 uppercase tracking-wider">Theme</h4>
              <p className="text-orange-900">{aiInsights.summary}</p>
            </div>
            <div className="grid md:grid-cols-2 gap-4">
               <div>
                <h4 className="font-semibold text-sm text-orange-800 uppercase tracking-wider">Sentiment</h4>
                <div className="flex items-center gap-2 mt-1">
                  <span className={cn(
                    "px-2 py-1 rounded-full text-xs font-medium uppercase",
                    aiInsights.sentiment === 'positive' ? "bg-green-100 text-green-800" :
                    aiInsights.sentiment === 'negative' ? "bg-red-100 text-red-800" :
                    "bg-gray-100 text-gray-800"
                  )}>
                    {aiInsights.sentiment}
                  </span>
                </div>
              </div>
              <div>
                <h4 className="font-semibold text-sm text-orange-800 uppercase tracking-wider">Suggested Actions</h4>
                <ul className="list-disc list-inside text-orange-900 text-sm mt-1">
                  {aiInsights.actionItems.map((item, i) => (
                    <li key={i}>{item}</li>
                  ))}
                </ul>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      <div className="grid md:grid-cols-4 gap-6 flex-1 min-h-0">
        {(['start', 'stop', 'continue'] as FeedbackType[]).map((type) => (
          <div key={type} className="flex flex-col h-full bg-gray-50/50 rounded-xl border p-4">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-semibold text-lg capitalize flex items-center gap-2">
                <span className={cn("w-3 h-3 rounded-full", 
                  type === 'start' ? "bg-green-500" : 
                  type === 'stop' ? "bg-red-500" : "bg-slate-500"
                )} />
                {COLUMN_TITLES[type]}
              </h3>
              <span className="text-xs text-muted-foreground bg-card px-2 py-1 rounded-full border">
                {feedback.filter(f => f.type === type).length}
              </span>
            </div>

            <div className="flex-1 space-y-3 overflow-y-auto mb-4 pr-2">
              {feedback.filter(f => f.type === type).map((item) => (
                <Card key={item.id} className="group relative hover:shadow-md transition-shadow">
                  <CardContent className="p-4">
                    <p className="text-sm mb-3">{item.content}</p>
                    <div className="flex items-center justify-between">
                      <button 
                        onClick={() => handleVote(item.id)}
                        className="flex items-center gap-1 text-xs text-muted-foreground hover:text-primary transition-colors bg-secondary/50 px-2 py-1 rounded-full"
                      >
                        <ThumbsUp className="h-3 w-3" />
                        {item.votes}
                      </button>
                      <button 
                        onClick={() => handleDelete(item.id)}
                        className="opacity-0 group-hover:opacity-100 text-muted-foreground hover:text-destructive transition-opacity"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>

            {activeColumn === type ? (
              <div className="space-y-2 animate-in fade-in slide-in-from-bottom-2">
                <textarea
                  className="w-full p-3 text-sm border rounded-md focus:outline-none focus:ring-2 focus:ring-primary min-h-[80px]"
                  placeholder={`What should we ${COLUMN_TITLES[type].toLowerCase()}?`}
                  value={newItemContent}
                  onChange={(e) => setNewItemContent(e.target.value)}
                  autoFocus
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' && !e.shiftKey) {
                      e.preventDefault();
                      handleAddItem(type);
                    }
                  }}
                />
                <div className="flex gap-2">
                  <Button size="sm" onClick={() => handleAddItem(type)}>Add Card</Button>
                  <Button size="sm" variant="ghost" onClick={() => setActiveColumn(null)}>Cancel</Button>
                </div>
              </div>
            ) : (
              <Button 
                variant="outline" 
                className="w-full border-dashed text-muted-foreground hover:text-primary hover:border-primary"
                onClick={() => setActiveColumn(type)}
              >
                <Plus className="h-4 w-4 mr-2" />
                Add Item
              </Button>
            )}
          </div>
        ))}

        {/* Action Plan Column */}
        <div className="flex flex-col h-full bg-orange-50/30 rounded-xl border border-orange-100 p-4">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-semibold text-lg capitalize flex items-center gap-2 text-orange-900">
              <span className="w-3 h-3 rounded-full bg-orange-500" />
              Action Plan
            </h3>
            <span className="text-xs text-muted-foreground bg-card px-2 py-1 rounded-full border">
              {actionItems.length}
            </span>
          </div>

          <div className="flex-1 space-y-3 overflow-y-auto mb-4 pr-2">
            {actionItems.map((item) => (
              <Card key={item.id} className="group relative hover:shadow-md transition-shadow border-l-4 border-l-orange-500">
                <CardContent className="p-4">
                  <p className="text-sm mb-3 font-medium">{item.content}</p>
                  <div className="flex items-center justify-between mt-2">
                    {item.assignee ? (
                      <div className="flex items-center gap-2">
                         <div 
                          className={cn(
                            "h-5 w-5 rounded-full flex items-center justify-center text-[10px] font-bold shrink-0",
                            users.find(u => u.id === item.assignee)?.color || "bg-gray-100"
                          )}
                        >
                          {users.find(u => u.id === item.assignee)?.avatar}
                        </div>
                        <span className="text-xs text-muted-foreground">
                          {users.find(u => u.id === item.assignee)?.name}
                        </span>
                      </div>
                    ) : (
                      <span className="text-xs text-muted-foreground italic">Unassigned</span>
                    )}
                    <button 
                      onClick={() => setActionItems(actionItems.filter(a => a.id !== item.id))}
                      className="opacity-0 group-hover:opacity-100 text-muted-foreground hover:text-destructive transition-opacity"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>

          <div className="space-y-2 pt-2 border-t border-orange-100">
            <input
              className="w-full p-2 text-sm border rounded-md focus:outline-none focus:ring-2 focus:ring-primary"
              placeholder="New action item..."
              value={newActionContent}
              onChange={(e) => setNewActionContent(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') handleAddActionItem();
              }}
            />
            <div className="flex gap-2">
              <select
                className="flex-1 p-2 text-sm border rounded-md focus:outline-none focus:ring-2 focus:ring-primary bg-white"
                value={newActionAssignee}
                onChange={(e) => setNewActionAssignee(e.target.value)}
              >
                <option value="">Assign to...</option>
                {users.map(user => (
                  <option key={user.id} value={user.id}>{user.name}</option>
                ))}
              </select>
              <Button size="sm" onClick={handleAddActionItem} disabled={!newActionContent.trim()}>
                Add
              </Button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Retrospective;
