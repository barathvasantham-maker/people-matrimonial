import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Card, CardContent } from '@/components/ui/card';
import { Users, TrendingUp, Wallet, DollarSign } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/lib/auth';

const AgentHome = () => {
  const { user } = useAuth();
  const [stats, setStats] = useState({
    managedProfiles: 0,
    totalUnlocks30d: 0,
    earnings30d: 0,
    pendingPayouts: 0,
  });

  useEffect(() => {
    if (user) {
      fetchStats();
    }
  }, [user]);

  const fetchStats = async () => {
    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

    // Managed profiles count
    const { count: profileCount } = await supabase
      .from('profiles')
      .select('*', { count: 'exact', head: true })
      .eq('managed_by_agent_id', user?.id);

    // Get profile IDs
    const { data: profileData } = await supabase
      .from('profiles')
      .select('id')
      .eq('managed_by_agent_id', user?.id);
    
    const profileIds = profileData?.map(p => p.id) || [];

    // Total unlocks in last 30 days
    const { count: unlockCount } = await supabase
      .from('contact_unlocks')
      .select('*', { count: 'exact', head: true })
      .eq('status', 'success')
      .gte('unlocked_at', thirtyDaysAgo.toISOString())
      .in('profile_id', profileIds);

    // Earnings (wallet transactions)
    const { data: wallet } = await supabase
      .from('wallets')
      .select('balance_minor_units')
      .eq('owner_id', user?.id)
      .eq('owner_type', 'agent')
      .maybeSingle();

    // Pending payouts
    const { data: payouts } = await supabase
      .from('payout_requests')
      .select('amount_minor_units')
      .eq('agent_user_id', user?.id)
      .eq('status', 'pending');

    setStats({
      managedProfiles: profileCount || 0,
      totalUnlocks30d: unlockCount || 0,
      earnings30d: wallet?.balance_minor_units || 0,
      pendingPayouts: payouts?.reduce((sum, p) => sum + p.amount_minor_units, 0) || 0,
    });
  };

  const formatCurrency = (minorUnits: number) => {
    return `₹${(minorUnits / 100).toFixed(2)}`;
  };

  return (
    <div>
      <div className="mb-8">
        <h1 className="text-3xl font-bold mb-2">Agent Dashboard</h1>
        <p className="text-muted-foreground">Manage profiles and track your earnings</p>
      </div>

      {/* Stats Cards */}
      <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-4">
        <Link to="/agent/profiles">
          <Card className="hover:shadow-lg transition-all cursor-pointer">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground mb-1">Managed Profiles</p>
                  <p className="text-3xl font-bold">{stats.managedProfiles}</p>
                </div>
                <Users className="h-10 w-10 text-primary" />
              </div>
            </CardContent>
          </Card>
        </Link>

        <Link to="/agent/leads">
          <Card className="hover:shadow-lg transition-all cursor-pointer">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground mb-1">Total Unlocks (30d)</p>
                  <p className="text-3xl font-bold">{stats.totalUnlocks30d}</p>
                </div>
                <TrendingUp className="h-10 w-10 text-accent" />
              </div>
            </CardContent>
          </Card>
        </Link>

        <Link to="/agent/wallet">
          <Card className="hover:shadow-lg transition-all cursor-pointer">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground mb-1">Earnings (30d)</p>
                  <p className="text-3xl font-bold">{formatCurrency(stats.earnings30d)}</p>
                </div>
                <Wallet className="h-10 w-10 text-gold" />
              </div>
            </CardContent>
          </Card>
        </Link>

        <Card className="border-orange-200">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground mb-1">Pending Payouts</p>
                <p className="text-3xl font-bold">{formatCurrency(stats.pendingPayouts)}</p>
              </div>
              <DollarSign className="h-10 w-10 text-orange-500" />
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default AgentHome;
