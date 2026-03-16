import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { ArrowRight, TrendingUp, CheckCircle2, MessageSquare, Users, History, AlertTriangle, X } from 'lucide-react';
import { Link } from 'react-router-dom';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, LineChart, Line } from 'recharts';
import { cn } from '@/lib/utils';
import { motion, AnimatePresence } from 'framer-motion';

const mockSentimentData = [
  { name: 'Sprint 1', score: 3.2 },
  { name: 'Sprint 2', score: 3.5 },
  { name: 'Sprint 3', score: 3.1 },
  { name: 'Sprint 4', score: 3.8 },
  { name: 'Sprint 5', score: 4.2 },
];

import { users } from '@/data/mockData';

interface ActionItem {
  id: string;
  content: string;
  status: 'pending' | 'in-progress' | 'completed';
  priority: 'low' | 'medium' | 'high';
  assignee?: string;
  flare?: {
    reason: string;
    message?: string;
    isOpen: boolean;
  };
}

const initialLastSprintActions: ActionItem[] = [
  { id: '1', content: 'Fix the login timeout issue', status: 'pending', priority: 'high', assignee: '2' },
  { id: '2', content: 'Update API documentation', status: 'completed', priority: 'medium', assignee: '1' },
  { id: '3', content: 'Schedule team bonding event', status: 'in-progress', priority: 'low', assignee: '3' },
];

const Dashboard: React.FC = () => {
  const [actions, setActions] = useState<ActionItem[]>(initialLastSprintActions);
  const [selectedActionId, setSelectedActionId] = useState<string | null>(null);
  const [flareReason, setFlareReason] = useState<string | null>(null);
  const [flareMessage, setFlareMessage] = useState('');

  const handleUpdateStatus = (id: string) => {
    setSelectedActionId(id);
    setFlareReason(null);
    setFlareMessage('');
  };

  const handleSubmitFlare = () => {
    if (!selectedActionId || !flareReason) return;

    setActions(actions.map(action => {
      if (action.id === selectedActionId) {
        return {
          ...action,
          flare: {
            reason: flareReason,
            message: flareMessage,
            isOpen: true
          }
        };
      }
      return action;
    }));

    setSelectedActionId(null);
  };

  const reasons = [
    "Didn't have time",
    "Forgot",
    "Still struggling",
    "Need help"
  ];

  return (
    <div className="space-y-8 relative">
      <AnimatePresence>
        {selectedActionId && (
          <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
            <motion.div 
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="bg-card w-full max-w-md rounded-xl shadow-lg border p-6 space-y-4"
            >
              <div className="flex items-center justify-between">
                <h3 className="text-lg font-semibold">What happened?</h3>
                <button onClick={() => setSelectedActionId(null)} className="text-muted-foreground hover:text-foreground">
                  <X className="h-4 w-4" />
                </button>
              </div>
              
              <div className="grid grid-cols-2 gap-3">
                {reasons.map((reason) => (
                  <button
                    key={reason}
                    onClick={() => setFlareReason(reason)}
                    className={cn(
                      "p-3 rounded-lg border text-sm font-medium transition-colors text-left",
                      flareReason === reason 
                        ? "bg-primary/10 border-primary text-primary" 
                        : "hover:bg-accent hover:text-accent-foreground"
                    )}
                  >
                    {reason}
                  </button>
                ))}
              </div>

              {flareReason === 'Need help' && (
                <div className="space-y-2 animate-in fade-in slide-in-from-top-2">
                  <label className="text-sm font-medium">How can the team help?</label>
                  <textarea
                    className="w-full p-3 text-sm border rounded-md focus:outline-none focus:ring-2 focus:ring-primary min-h-[80px] bg-background"
                    placeholder="e.g., Need help figuring out how to run refinement sessions."
                    value={flareMessage}
                    onChange={(e) => setFlareMessage(e.target.value)}
                    autoFocus
                  />
                </div>
              )}

              <div className="flex justify-end gap-2 pt-2">
                <Button variant="ghost" onClick={() => setSelectedActionId(null)}>Cancel</Button>
                <Button 
                  onClick={handleSubmitFlare}
                  disabled={!flareReason || (flareReason === 'Need help' && !flareMessage.trim())}
                >
                  {flareReason === 'Need help' ? 'Send Flare' : 'Update Status'}
                </Button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-3xl font-bold tracking-tight">Team Pulse</h2>
          <p className="text-muted-foreground">Here's how your team is doing this sprint.</p>
        </div>
        <Button asChild>
          <Link to="/retrospectives">
            Start Retrospective <ArrowRight className="ml-2 h-4 w-4" />
          </Link>
        </Button>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Avg. Sentiment</CardTitle>
            <TrendingUp className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">4.2</div>
            <p className="text-xs text-muted-foreground">+10.5% from last sprint</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Action Items</CardTitle>
            <CheckCircle2 className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">12</div>
            <p className="text-xs text-muted-foreground">3 pending, 9 completed</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Participation</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">92%</div>
            <p className="text-xs text-muted-foreground">Team members active</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Retros</CardTitle>
            <History className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">5</div>
            <p className="text-xs text-muted-foreground">Since project start</p>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-7">
        <Card className="col-span-4">
          <CardHeader>
            <CardTitle>Sentiment Trend</CardTitle>
            <CardDescription>How the team is feeling over the last 5 sprints.</CardDescription>
          </CardHeader>
          <CardContent className="pl-2">
            <ResponsiveContainer width="100%" height={350}>
              <LineChart data={mockSentimentData}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} />
                <XAxis 
                  dataKey="name" 
                  stroke="#888888" 
                  fontSize={12} 
                  tickLine={false} 
                  axisLine={false} 
                />
                <YAxis 
                  stroke="#888888" 
                  fontSize={12} 
                  tickLine={false} 
                  axisLine={false} 
                  tickFormatter={(value) => `${value}`} 
                  domain={[0, 5]}
                />
                <Tooltip 
                  contentStyle={{ backgroundColor: 'hsl(var(--card))', borderColor: 'hsl(var(--border))', borderRadius: '8px' }}
                  itemStyle={{ color: 'hsl(var(--foreground))' }}
                />
                <Line 
                  type="monotone" 
                  dataKey="score" 
                  stroke="hsl(var(--primary))" 
                  strokeWidth={2} 
                  activeDot={{ r: 8 }} 
                />
              </LineChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
        
        <Card className="col-span-3 border-l-4 border-l-primary/20">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              Last Sprint's Actions
              <span className="flex h-2 w-2 rounded-full bg-red-500 animate-pulse" />
            </CardTitle>
            <CardDescription>Did we actually do the things we said we'd do?</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {actions.map((item) => (
                <div key={item.id} className={cn(
                  "flex items-start space-x-4 border rounded-lg p-3 transition-colors relative overflow-hidden",
                  item.status !== 'completed' ? "bg-red-50/50 border-red-100" : "bg-card border-border",
                  item.flare?.isOpen && "bg-orange-50/50 border-orange-200"
                )}>
                  {item.flare?.isOpen && (
                    <div className="absolute top-0 right-0 p-1 bg-orange-100 rounded-bl-lg border-b border-l border-orange-200">
                      <span className="text-[10px] font-bold uppercase tracking-wider text-orange-700 flex items-center gap-1">
                        <AlertTriangle className="h-3 w-3" /> Flare Open
                      </span>
                    </div>
                  )}
                  
                  <div className={cn(
                    "mt-1 h-2 w-2 rounded-full shrink-0",
                    item.status === 'completed' ? "bg-green-500" : 
                    item.flare?.isOpen ? "bg-orange-500 animate-pulse" :
                    item.status === 'in-progress' ? "bg-orange-500" : "bg-red-500"
                  )} />
                  <div className="space-y-2 flex-1">
                    <div className="flex items-start justify-between gap-2">
                      <p className={cn(
                        "text-sm font-medium leading-none",
                        item.status === 'completed' && "text-muted-foreground line-through"
                      )}>{item.content}</p>
                      {item.assignee && (
                        <div 
                          className={cn(
                            "h-6 w-6 rounded-full flex items-center justify-center text-[10px] font-bold shrink-0 ring-1 ring-white",
                            users.find(u => u.id === item.assignee)?.color || "bg-gray-100"
                          )}
                          title={users.find(u => u.id === item.assignee)?.name}
                        >
                          {users.find(u => u.id === item.assignee)?.avatar}
                        </div>
                      )}
                    </div>
                    
                    {item.flare?.isOpen ? (
                      <div className="bg-orange-100/50 p-2 rounded text-xs text-orange-900 border border-orange-100">
                        <p className="font-semibold mb-1">🚨 Flare sent to team:</p>
                        <p className="italic">"{item.flare.message || item.flare.reason}"</p>
                      </div>
                    ) : (
                      <div className="flex items-center justify-between">
                        <p className="text-xs text-muted-foreground capitalize">{item.status.replace('-', ' ')}</p>
                        {item.status !== 'completed' && (
                          <button 
                            onClick={() => handleUpdateStatus(item.id)}
                            className="text-[10px] font-bold uppercase tracking-wider text-red-600 bg-red-100 hover:bg-red-200 px-2 py-1 rounded transition-colors"
                          >
                            Action Required
                          </button>
                        )}
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default Dashboard;
