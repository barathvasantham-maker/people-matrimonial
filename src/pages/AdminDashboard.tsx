import { useEffect, useState } from 'react';
import { useNavigate, Link, Routes, Route } from 'react-router-dom';
import { useAuth } from '@/lib/auth';
import { Button } from '@/components/ui/button';
import { LogOut, Users, Unlock, DollarSign, Wallet, Home } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { KPICard } from '@/components/admin/KPICards';
import { AdminCharts } from '@/components/admin/AdminCharts';
import { TopAgentsTable } from '@/components/admin/TopAgentsTable';
import Configs from './admin/Configs';
import Agents from './admin/Agents';
import PayoutRequests from './admin/PayoutRequests';
import Moderation from './admin/Moderation';

interface KPIData {
  newProfiles7d: number;
  unlocks7d: number;
  gmv7d: number;
  payouts7d: number;
}

interface ChartData {
  date: string;
  value: number;
}

interface TopAgent {
  agent_id: string;
  agent_email: string;
  total_earnings: number;
  unlock_count: number;
}

const AdminHome = () => {
  const [kpiData, setKpiData] = useState<KPIData>({
    newProfiles7d: 0,
    unlocks7d: 0,
    gmv7d: 0,
    payouts7d: 0,
  });
  const [unlocksChartData, setUnlocksChartData] = useState<ChartData[]>([]);
  const [gmvChartData, setGmvChartData] = useState<ChartData[]>([]);
  const [topAgents, setTopAgents] = useState<TopAgent[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      
      // Calculate date ranges
      const now = new Date();
      const sevenDaysAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
      const thirtyDaysAgo = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);

      // Fetch KPIs
      // New profiles (7d)
      const { count: newProfiles } = await supabase
        .from('profiles')
        .select('*', { count: 'exact', head: true })
        .gte('created_at', sevenDaysAgo.toISOString());

      // Contact unlocks (7d)
      const { count: unlocks7d, data: unlocks7dData } = await supabase
        .from('contact_unlocks')
        .select('price_minor_units', { count: 'exact' })
        .eq('status', 'success')
        .gte('unlocked_at', sevenDaysAgo.toISOString());

      // GMV (7d) - sum of all successful unlocks
      const gmv7d = unlocks7dData?.reduce((sum, unlock) => sum + (unlock.price_minor_units || 0), 0) || 0;

      // Agent payouts (7d)
      const { data: payouts7dData } = await supabase
        .from('wallet_txns')
        .select('amount_minor_units')
        .eq('source', 'contact_unlock')
        .eq('direction', 'credit')
        .gte('created_at', sevenDaysAgo.toISOString());

      const payouts7d = payouts7dData?.reduce((sum, txn) => sum + (txn.amount_minor_units || 0), 0) || 0;

      setKpiData({
        newProfiles7d: newProfiles || 0,
        unlocks7d: unlocks7d || 0,
        gmv7d,
        payouts7d,
      });

      // Fetch chart data (30 days)
      // Unlocks per day
      const { data: unlocksData } = await supabase
        .from('contact_unlocks')
        .select('unlocked_at')
        .eq('status', 'success')
        .gte('unlocked_at', thirtyDaysAgo.toISOString())
        .order('unlocked_at');

      // GMV per day
      const { data: gmvData } = await supabase
        .from('contact_unlocks')
        .select('unlocked_at, price_minor_units')
        .eq('status', 'success')
        .gte('unlocked_at', thirtyDaysAgo.toISOString())
        .order('unlocked_at');

      // Process chart data
      const unlocksByDay = processChartData(unlocksData, 'count');
      const gmvByDay = processChartData(gmvData, 'sum', 'price_minor_units');

      setUnlocksChartData(unlocksByDay);
      setGmvChartData(gmvByDay);

      // Fetch top 10 agents
      const { data: agentsData } = await supabase
        .from('wallet_txns')
        .select(`
          wallet_id,
          amount_minor_units,
          wallets!inner(owner_id, owner_type),
          created_at
        `)
        .eq('source', 'contact_unlock')
        .eq('direction', 'credit')
        .gte('created_at', thirtyDaysAgo.toISOString());

      // Group by agent and calculate totals
      const agentEarnings = new Map<string, { earnings: number; count: number }>();
      
      agentsData?.forEach((txn: any) => {
        const ownerId = txn.wallets.owner_id;
        if (!ownerId) return;
        
        const current = agentEarnings.get(ownerId) || { earnings: 0, count: 0 };
        agentEarnings.set(ownerId, {
          earnings: current.earnings + (txn.amount_minor_units || 0),
          count: current.count + 1,
        });
      });

      // Get agent emails
      const agentIds = Array.from(agentEarnings.keys());
      const { data: usersData } = await supabase
        .from('users')
        .select('id, email')
        .in('id', agentIds);

      const topAgentsList = agentIds
        .map(id => {
          const user = usersData?.find(u => u.id === id);
          const stats = agentEarnings.get(id)!;
          return {
            agent_id: id,
            agent_email: user?.email || 'Unknown',
            total_earnings: stats.earnings,
            unlock_count: stats.count,
          };
        })
        .sort((a, b) => b.total_earnings - a.total_earnings)
        .slice(0, 10);

      setTopAgents(topAgentsList);
    } catch (error) {
      console.error('Error fetching dashboard data:', error);
    } finally {
      setLoading(false);
    }
  };

  const processChartData = (
    data: any[] | null, 
    type: 'count' | 'sum', 
    field?: string
  ): ChartData[] => {
    if (!data) return [];

    const grouped = new Map<string, number>();
    
    data.forEach((item: any) => {
      const date = new Date(item.unlocked_at).toISOString().split('T')[0];
      const current = grouped.get(date) || 0;
      
      if (type === 'count') {
        grouped.set(date, current + 1);
      } else if (type === 'sum' && field) {
        grouped.set(date, current + (item[field] || 0));
      }
    });

    // Fill in missing dates
    const result: ChartData[] = [];
    const endDate = new Date();
    const startDate = new Date(endDate.getTime() - 30 * 24 * 60 * 60 * 1000);

    for (let d = new Date(startDate); d <= endDate; d.setDate(d.getDate() + 1)) {
      const dateStr = d.toISOString().split('T')[0];
      result.push({
        date: new Date(dateStr).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
        value: grouped.get(dateStr) || 0,
      });
    }

    return result;
  };

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold mb-2">Admin Dashboard</h1>
        <p className="text-muted-foreground">Monitor platform performance and key metrics</p>
      </div>

      {/* KPI Cards */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <KPICard
          title="New Profiles (7d)"
          value={kpiData.newProfiles7d}
          icon={Users}
          loading={loading}
        />
        <KPICard
          title="Contact Unlocks (7d)"
          value={kpiData.unlocks7d}
          icon={Unlock}
          loading={loading}
        />
        <KPICard
          title="GMV (7d)"
          value={`₹${(kpiData.gmv7d / 100).toFixed(2)}`}
          icon={DollarSign}
          loading={loading}
        />
        <KPICard
          title="Agent Payouts (7d)"
          value={`₹${(kpiData.payouts7d / 100).toFixed(2)}`}
          icon={Wallet}
          loading={loading}
        />
      </div>

      {/* Charts */}
      <AdminCharts
        unlocksData={unlocksChartData}
        gmvData={gmvChartData}
        loading={loading}
      />

      {/* Top Agents Table */}
      <TopAgentsTable agents={topAgents} loading={loading} />
    </div>
  );
};

const AdminDashboard = () => {
  const { user, loading, signOut, userRole } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (!loading && !user) {
      navigate('/auth/signin');
    }
    
    if (!loading && user && userRole && userRole !== 'admin') {
      navigate('/dashboard');
    }
  }, [user, loading, navigate, userRole]);

  if (loading || !user) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-pulse text-lg">Loading...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b bg-card sticky top-0 z-50">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <Link to="/admin" className="text-2xl font-bold bg-gradient-to-r from-primary to-primary/70 bg-clip-text text-transparent">
            People Matrimony Admin
          </Link>
          <div className="flex items-center gap-4">
            <nav className="flex items-center gap-2">
              <Link to="/admin">
                <Button variant="ghost" size="sm">Overview</Button>
              </Link>
              <Link to="/admin/configs">
                <Button variant="ghost" size="sm">Configs</Button>
              </Link>
              <Link to="/admin/agents">
                <Button variant="ghost" size="sm">Agents</Button>
              </Link>
              <Link to="/admin/payouts">
                <Button variant="ghost" size="sm">Payouts</Button>
              </Link>
              <Link to="/admin/moderation">
                <Button variant="ghost" size="sm">Moderation</Button>
              </Link>
            </nav>
            <div className="flex items-center gap-3 border-l pl-4">
              <Link to="/">
                <Button variant="ghost" size="sm">
                  <Home className="h-4 w-4 mr-2" />
                  Home
                </Button>
              </Link>
              <span className="text-sm text-muted-foreground">{user.email}</span>
              <Button variant="outline" size="sm" onClick={() => signOut()}>
                <LogOut className="h-4 w-4 mr-2" />
                Sign Out
              </Button>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <div className="container mx-auto px-4 py-8">
        <Routes>
          <Route index element={<AdminHome />} />
          <Route path="configs" element={<Configs />} />
          <Route path="agents" element={<Agents />} />
          <Route path="payouts" element={<PayoutRequests />} />
          <Route path="moderation" element={<Moderation />} />
        </Routes>
      </div>
    </div>
  );
};

export default AdminDashboard;