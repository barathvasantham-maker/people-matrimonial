import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Trophy, Medal, Award } from 'lucide-react';

interface TopAgent {
  agent_id: string;
  agent_email: string;
  total_earnings: number;
  unlock_count: number;
}

interface TopAgentsTableProps {
  agents: TopAgent[];
  loading?: boolean;
}

export const TopAgentsTable = ({ agents, loading }: TopAgentsTableProps) => {
  const getRankIcon = (index: number) => {
    switch (index) {
      case 0:
        return <Trophy className="h-4 w-4 text-gold" />;
      case 1:
        return <Medal className="h-4 w-4 text-muted-foreground" />;
      case 2:
        return <Award className="h-4 w-4 text-[hsl(45_75%_45%)]" />;
      default:
        return <span className="text-sm font-medium text-muted-foreground">#{index + 1}</span>;
    }
  };

  if (loading) {
    return (
      <Card>
        <CardHeader>
          <div className="h-6 bg-muted animate-pulse rounded w-64 mb-2" />
          <div className="h-4 bg-muted animate-pulse rounded w-48" />
        </CardHeader>
        <CardContent>
          <div className="space-y-2">
            {[...Array(5)].map((_, i) => (
              <div key={i} className="h-12 bg-muted animate-pulse rounded" />
            ))}
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Top 10 Agents by Earnings</CardTitle>
        <CardDescription>Last 30 days commission earnings</CardDescription>
      </CardHeader>
      <CardContent>
        {agents.length === 0 ? (
          <div className="text-center py-8 text-muted-foreground">
            No agent data available
          </div>
        ) : (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="w-16">Rank</TableHead>
                <TableHead>Agent Email</TableHead>
                <TableHead className="text-right">Unlocks</TableHead>
                <TableHead className="text-right">Earnings</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {agents.map((agent, index) => (
                <TableRow key={agent.agent_id}>
                  <TableCell>
                    <div className="flex items-center justify-center">
                      {getRankIcon(index)}
                    </div>
                  </TableCell>
                  <TableCell className="font-medium">{agent.agent_email}</TableCell>
                  <TableCell className="text-right">
                    <Badge variant="secondary">{agent.unlock_count}</Badge>
                  </TableCell>
                  <TableCell className="text-right font-semibold">
                    ₹{(agent.total_earnings / 100).toFixed(2)}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        )}
      </CardContent>
    </Card>
  );
};
