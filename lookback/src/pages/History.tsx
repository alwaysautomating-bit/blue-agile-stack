import React from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Calendar, Users, CheckCircle2, ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';

const mockHistory = [
  {
    id: '1',
    sprintName: 'Sprint 4',
    date: '2023-10-27',
    sentiment: 3.8,
    actionItemsCompleted: 3,
    totalActionItems: 4,
    summary: 'Team felt good about velocity but struggled with unclear requirements.',
  },
  {
    id: '2',
    sprintName: 'Sprint 3',
    date: '2023-10-13',
    sentiment: 3.1,
    actionItemsCompleted: 2,
    totalActionItems: 5,
    summary: 'Major blockers with external API. Morale was low.',
  },
  {
    id: '3',
    sprintName: 'Sprint 2',
    date: '2023-09-29',
    sentiment: 3.5,
    actionItemsCompleted: 4,
    totalActionItems: 4,
    summary: 'Good collaboration. Onboarding new members went well.',
  },
];

const History: React.FC = () => {
  return (
    <div className="space-y-8">
      <div>
        <h2 className="text-3xl font-bold tracking-tight">Retrospective History</h2>
        <p className="text-muted-foreground">View past insights and track your team's improvement over time.</p>
      </div>

      <div className="grid gap-4">
        {mockHistory.map((retro) => (
          <Card key={retro.id} className="hover:bg-accent/5 transition-colors">
            <CardHeader className="pb-2">
              <div className="flex items-center justify-between">
                <div className="space-y-1">
                  <CardTitle className="text-xl">{retro.sprintName}</CardTitle>
                  <div className="flex items-center text-sm text-muted-foreground gap-4">
                    <span className="flex items-center gap-1">
                      <Calendar className="h-3 w-3" />
                      {retro.date}
                    </span>
                    <span className="flex items-center gap-1">
                      <Users className="h-3 w-3" />
                      Sentiment: {retro.sentiment}/5
                    </span>
                  </div>
                </div>
                <Link to={`/retrospectives/${retro.id}`} className="text-sm font-medium text-primary hover:underline flex items-center gap-1">
                  View Details <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-muted-foreground mb-4">{retro.summary}</p>
              <div className="flex items-center gap-4">
                <div className="flex items-center gap-2 text-sm">
                  <CheckCircle2 className="h-4 w-4 text-green-500" />
                  <span className="font-medium">{retro.actionItemsCompleted}/{retro.totalActionItems}</span>
                  <span className="text-muted-foreground">Action Items Completed</span>
                </div>
                {retro.actionItemsCompleted === retro.totalActionItems && (
                  <Badge variant="secondary" className="bg-green-100 text-green-800 hover:bg-green-200">
                    All Completed
                  </Badge>
                )}
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
};

export default History;
