import React from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Plus, User, Mail, Shield } from 'lucide-react';

const mockTeam = [
  { id: '1', name: 'Jane Doe', role: 'Product Owner', email: 'jane@example.com', avatar: 'JD' },
  { id: '2', name: 'John Smith', role: 'Developer', email: 'john@example.com', avatar: 'JS' },
  { id: '3', name: 'Alice Johnson', role: 'Designer', email: 'alice@example.com', avatar: 'AJ' },
  { id: '4', name: 'Bob Brown', role: 'Developer', email: 'bob@example.com', avatar: 'BB' },
];

const Team: React.FC = () => {
  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-3xl font-bold tracking-tight">Team Members</h2>
          <p className="text-muted-foreground">Manage your team and their roles.</p>
        </div>
        <Button>
          <Plus className="mr-2 h-4 w-4" />
          Add Member
        </Button>
      </div>

      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {mockTeam.map((member) => (
          <Card key={member.id} className="hover:shadow-md transition-shadow">
            <CardHeader className="flex flex-row items-center gap-4 pb-2">
              <div className="h-12 w-12 rounded-full bg-primary/10 flex items-center justify-center text-lg font-bold text-primary">
                {member.avatar}
              </div>
              <div className="space-y-1">
                <CardTitle className="text-lg">{member.name}</CardTitle>
                <CardDescription>{member.role}</CardDescription>
              </div>
            </CardHeader>
            <CardContent>
              <div className="space-y-2 text-sm text-muted-foreground">
                <div className="flex items-center gap-2">
                  <Mail className="h-4 w-4" />
                  {member.email}
                </div>
                <div className="flex items-center gap-2">
                  <Shield className="h-4 w-4" />
                  Member
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
};

export default Team;
