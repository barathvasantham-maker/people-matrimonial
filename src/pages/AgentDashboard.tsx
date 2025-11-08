import { useEffect } from 'react';
import { useNavigate, Link, Routes, Route } from 'react-router-dom';
import { useAuth } from '@/lib/auth';
import { Button } from '@/components/ui/button';
import { LogOut, Home } from 'lucide-react';
import AgentHome from './agent/AgentHome';
import ManageProfiles from './agent/ManageProfiles';
import Leads from './agent/Leads';
import Wallet from './agent/Wallet';
import RequestPayout from './agent/RequestPayout';

const AgentDashboard = () => {
  const { user, loading, signOut, userRole } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (!loading && !user) {
      navigate('/auth/signin');
    }
    
    if (!loading && user && userRole && userRole !== 'agent') {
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
          <Link to="/agent" className="text-2xl font-bold bg-gradient-to-r from-primary to-primary/70 bg-clip-text text-transparent">
            People Matrimony Agent
          </Link>
          <div className="flex items-center gap-3">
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
      </header>

      {/* Main Content */}
      <div className="container mx-auto px-4 py-8">
        <Routes>
          <Route index element={<AgentHome />} />
          <Route path="profiles" element={<ManageProfiles />} />
          <Route path="leads" element={<Leads />} />
          <Route path="wallet" element={<Wallet />} />
          <Route path="request-payout" element={<RequestPayout />} />
        </Routes>
      </div>
    </div>
  );
};

export default AgentDashboard;