import { useEffect, useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';
import { Settings2, TrendingUp } from 'lucide-react';
import { format } from 'date-fns';

interface Agent {
  id: string;
  email: string;
  created_at: string;
  profile_count?: number;
  unlock_count?: number;
  commission_override?: number;
}

const Agents = () => {
  const [agents, setAgents] = useState<Agent[]>([]);
  const [loading, setLoading] = useState(true);
  const [defaultCommission, setDefaultCommission] = useState(30);
  const [selectedAgent, setSelectedAgent] = useState<Agent | null>(null);
  const [commissionInput, setCommissionInput] = useState('');
  const [isDialogOpen, setIsDialogOpen] = useState(false);

  useEffect(() => {
    fetchDefaultCommission();
    fetchAgents();
  }, []);

  const fetchDefaultCommission = async () => {
    const { data } = await supabase
      .from('configs')
      .select('value_json')
      .eq('key', 'agent_commission_pct')
      .maybeSingle();

    if (data?.value_json) {
      setDefaultCommission(parseInt(data.value_json as string));
    }
  };

  const fetchAgents = async () => {
    // Get all users with agent role
    const { data: agentUsers } = await supabase
      .from('users')
      .select('id, email, created_at')
      .eq('role', 'agent')
      .order('created_at', { ascending: false });

    if (agentUsers) {
      // Fetch commission overrides
      const { data: overrides } = await supabase
        .from('agents_overrides')
        .select('agent_user_id, commission_pct');

      // Fetch stats for each agent
      const enrichedAgents = await Promise.all(
        agentUsers.map(async (agent) => {
          // Profile count
          const { count: profileCount } = await supabase
            .from('profiles')
            .select('*', { count: 'exact', head: true })
            .eq('managed_by_agent_id', agent.id);

          // Unlock count
          const { data: profiles } = await supabase
            .from('profiles')
            .select('id')
            .eq('managed_by_agent_id', agent.id);

          const profileIds = profiles?.map(p => p.id) || [];
          
          let unlockCount = 0;
          if (profileIds.length > 0) {
            const { count } = await supabase
              .from('contact_unlocks')
              .select('*', { count: 'exact', head: true })
              .eq('status', 'success')
              .in('profile_id', profileIds);
            
            unlockCount = count || 0;
          }

          const override = overrides?.find(o => o.agent_user_id === agent.id);

          return {
            ...agent,
            profile_count: profileCount || 0,
            unlock_count: unlockCount,
            commission_override: override?.commission_pct,
          };
        })
      );

      setAgents(enrichedAgents);
    }
    setLoading(false);
  };

  const handleSetCommission = async () => {
    if (!selectedAgent) return;

    const commission = parseInt(commissionInput);
    if (isNaN(commission) || commission < 0 || commission > 100) {
      toast.error('Please enter a valid commission percentage (0-100)');
      return;
    }

    const { error } = await supabase
      .from('agents_overrides')
      .upsert({
        agent_user_id: selectedAgent.id,
        commission_pct: commission,
      }, {
        onConflict: 'agent_user_id',
      });

    if (error) {
      toast.error('Failed to update commission');
    } else {
      toast.success('Commission updated successfully');
      setIsDialogOpen(false);
      fetchAgents();
    }
  };

  const handleRemoveOverride = async (agentId: string) => {
    const { error } = await supabase
      .from('agents_overrides')
      .delete()
      .eq('agent_user_id', agentId);

    if (error) {
      toast.error('Failed to remove override');
    } else {
      toast.success('Override removed, using default commission');
      fetchAgents();
    }
  };

  const openCommissionDialog = (agent: Agent) => {
    setSelectedAgent(agent);
    setCommissionInput(agent.commission_override?.toString() || defaultCommission.toString());
    setIsDialogOpen(true);
  };

  if (loading) {
    return <div className="text-center py-12">Loading...</div>;
  }

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-3xl font-bold mb-2">Agent Management</h1>
        <p className="text-muted-foreground">Manage agent commissions and view performance</p>
      </div>

      <div className="mb-4 p-4 bg-muted rounded-lg">
        <p className="text-sm">
          <span className="font-medium">Default Commission:</span> {defaultCommission}%
          <span className="text-muted-foreground ml-2">(Configure in Platform Settings)</span>
        </p>
      </div>

      <Card>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Email</TableHead>
                <TableHead>Joined</TableHead>
                <TableHead>Profiles</TableHead>
                <TableHead>Total Unlocks</TableHead>
                <TableHead>Commission</TableHead>
                <TableHead>Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {agents.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={6} className="text-center py-12 text-muted-foreground">
                    No agents found
                  </TableCell>
                </TableRow>
              ) : (
                agents.map((agent) => (
                  <TableRow key={agent.id}>
                    <TableCell className="font-medium">{agent.email}</TableCell>
                    <TableCell className="text-sm text-muted-foreground">
                      {format(new Date(agent.created_at), 'MMM d, yyyy')}
                    </TableCell>
                    <TableCell>{agent.profile_count}</TableCell>
                    <TableCell>
                      <div className="flex items-center gap-2">
                        <TrendingUp className="h-4 w-4 text-green-500" />
                        {agent.unlock_count}
                      </div>
                    </TableCell>
                    <TableCell>
                      {agent.commission_override ? (
                        <Badge variant="default">{agent.commission_override}% (Override)</Badge>
                      ) : (
                        <Badge variant="secondary">{defaultCommission}% (Default)</Badge>
                      )}
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-2">
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => openCommissionDialog(agent)}
                        >
                          <Settings2 className="h-4 w-4 mr-2" />
                          Set Commission
                        </Button>
                        {agent.commission_override && (
                          <Button
                            size="sm"
                            variant="ghost"
                            onClick={() => handleRemoveOverride(agent.id)}
                          >
                            Reset
                          </Button>
                        )}
                      </div>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      {/* Commission Dialog */}
      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Set Commission Override</DialogTitle>
            <DialogDescription>
              Set a custom commission rate for {selectedAgent?.email}
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div>
              <Label htmlFor="commission">Commission Percentage</Label>
              <div className="flex items-center gap-3 mt-2">
                <Input
                  id="commission"
                  type="number"
                  value={commissionInput}
                  onChange={(e) => setCommissionInput(e.target.value)}
                  min="0"
                  max="100"
                  placeholder={`Default: ${defaultCommission}%`}
                />
                <span className="text-sm text-muted-foreground">%</span>
              </div>
              <p className="text-xs text-muted-foreground mt-2">
                Leave blank to use default rate ({defaultCommission}%)
              </p>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsDialogOpen(false)}>
              Cancel
            </Button>
            <Button onClick={handleSetCommission}>Save Override</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default Agents;
