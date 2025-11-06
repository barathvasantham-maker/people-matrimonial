import { useEffect } from 'react';
import { useNavigate, Link, Routes, Route } from 'react-router-dom';
import { useAuth } from '@/lib/auth';
import { Button } from '@/components/ui/button';
import { LogOut } from 'lucide-react';
import Configs from './admin/Configs';
import Agents from './admin/Agents';

const AdminHome = () => {
  return (
    <div>
      <div className="mb-8">
        <h1 className="text-3xl font-bold mb-2">Admin Dashboard</h1>
        <p className="text-muted-foreground">Manage platform operations and configuration</p>
      </div>
      <div className="grid gap-4">
        <p className="text-muted-foreground">Select a section from the navigation above</p>
      </div>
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
              <Link to="/admin/configs">
                <Button variant="ghost" size="sm">Configs</Button>
              </Link>
              <Link to="/admin/agents">
                <Button variant="ghost" size="sm">Agents</Button>
              </Link>
            </nav>
            <div className="flex items-center gap-3 border-l pl-4">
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
        </Routes>
      </div>
    </div>
  );
};

export default AdminDashboard;