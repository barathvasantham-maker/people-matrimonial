import { useEffect, useState } from "react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { supabase } from "@/integrations/supabase/client";
import { useNavigate } from "react-router-dom";
import { AlertTriangle, CheckCircle, Clock, Users } from "lucide-react";

export default function OwnerOverview() {
  const navigate = useNavigate();
  const [stats, setStats] = useState({
    totalUsers: 0,
    activeUsers: 0,
    newSignupsToday: 0,
    interestsToday: 0,
    messagesToday: 0,
    pendingPhotos: 0,
    pendingProfiles: 0,
    reportedProfiles: 0,
  });

  useEffect(() => {
    fetchStats();
  }, []);

  const fetchStats = async () => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    
    const [users, profiles, photos, interests, messages, reports] = await Promise.all([
      supabase.from('users').select('id, created_at', { count: 'exact' }),
      supabase.from('profiles').select('id, status', { count: 'exact' }),
      supabase.from('photo_moderation_queue').select('id', { count: 'exact', head: true }).eq('status', 'pending'),
      supabase.from('interests').select('id, created_at', { count: 'exact' }),
      supabase.from('chat_messages').select('id, created_at', { count: 'exact' }),
      supabase.from('reports').select('id', { count: 'exact', head: true }).eq('status', 'open'),
    ]);

    const newSignupsToday = users.data?.filter(u => new Date(u.created_at) >= today).length || 0;
    const interestsToday = interests.data?.filter(i => new Date(i.created_at) >= today).length || 0;
    const messagesToday = messages.data?.filter(m => new Date(m.created_at) >= today).length || 0;
    const activeProfiles = profiles.data?.filter(p => p.status === 'active').length || 0;
    const draftProfiles = profiles.data?.filter(p => p.status === 'draft').length || 0;

    setStats({
      totalUsers: users.count || 0,
      activeUsers: activeProfiles,
      newSignupsToday,
      interestsToday,
      messagesToday,
      pendingPhotos: photos.count || 0,
      pendingProfiles: draftProfiles,
      reportedProfiles: reports.count || 0,
    });
  };

  return (
    <div className="container mx-auto p-6 space-y-6">
      <div>
        <h1 className="text-3xl font-bold mb-2">Dashboard Overview</h1>
        <p className="text-muted-foreground">Platform-wide controls and approval workflows</p>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card className="p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-muted-foreground">Total Users</p>
              <p className="text-3xl font-bold">{stats.totalUsers}</p>
            </div>
            <Users className="h-8 w-8 text-primary" />
          </div>
          <Button 
            variant="link" 
            className="mt-4 p-0 h-auto" 
            onClick={() => navigate('/owner/people')}
          >
            Manage Users →
          </Button>
        </Card>

        <Card className="p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-muted-foreground">Active Profiles</p>
              <p className="text-3xl font-bold">{stats.activeUsers}</p>
            </div>
            <CheckCircle className="h-8 w-8 text-success" />
          </div>
        </Card>

        <Card className="p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-muted-foreground">New Signups Today</p>
              <p className="text-3xl font-bold">{stats.newSignupsToday}</p>
            </div>
            <Users className="h-8 w-8 text-primary" />
          </div>
        </Card>

        <Card className="p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-muted-foreground">Interests Today</p>
              <p className="text-3xl font-bold">{stats.interestsToday}</p>
            </div>
            <CheckCircle className="h-8 w-8 text-accent" />
          </div>
        </Card>

        <Card className="p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-muted-foreground">Messages Today</p>
              <p className="text-3xl font-bold">{stats.messagesToday}</p>
            </div>
            <CheckCircle className="h-8 w-8 text-accent" />
          </div>
        </Card>

        <Card className="p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-muted-foreground">Pending Profiles</p>
              <p className="text-3xl font-bold">{stats.pendingProfiles}</p>
            </div>
            <Clock className="h-8 w-8 text-warning" />
          </div>
          <Button 
            variant="link" 
            className="mt-4 p-0 h-auto" 
            onClick={() => navigate('/owner/moderation/edits')}
          >
            Review →
          </Button>
        </Card>

        <Card className="p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-muted-foreground">Pending Photos</p>
              <p className="text-3xl font-bold">{stats.pendingPhotos}</p>
            </div>
            <Clock className="h-8 w-8 text-warning" />
          </div>
          <Button 
            variant="link" 
            className="mt-4 p-0 h-auto" 
            onClick={() => navigate('/owner/moderation/photos')}
          >
            Review →
          </Button>
        </Card>

        <Card className="p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-muted-foreground">Reported Profiles</p>
              <p className="text-3xl font-bold">{stats.reportedProfiles}</p>
            </div>
            <AlertTriangle className="h-8 w-8 text-destructive" />
          </div>
          <Button 
            variant="link" 
            className="mt-4 p-0 h-auto" 
            onClick={() => navigate('/owner/reports')}
          >
            Review →
          </Button>
        </Card>
      </div>

      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        <Card className="p-6">
          <h3 className="font-semibold mb-4 flex items-center gap-2">
            <CheckCircle className="h-5 w-5 text-success" />
            Quick Actions
          </h3>
          <div className="space-y-2">
            <Button variant="outline" className="w-full justify-start" onClick={() => navigate('/owner/moderation/photos')}>
              Review Photos
            </Button>
            <Button variant="outline" className="w-full justify-start" onClick={() => navigate('/owner/moderation/edits')}>
              Review Profile Edits
            </Button>
            <Button variant="outline" className="w-full justify-start" onClick={() => navigate('/owner/deletions')}>
              Review Deletions
            </Button>
            <Button variant="outline" className="w-full justify-start" onClick={() => navigate('/owner/admins')}>
              Manage Admins
            </Button>
          </div>
        </Card>

        <Card className="p-6">
          <h3 className="font-semibold mb-4">People Management</h3>
          <div className="space-y-2">
            <Button variant="outline" className="w-full justify-start" onClick={() => navigate('/owner/people')}>
              View All Users
            </Button>
            <Button variant="outline" className="w-full justify-start" onClick={() => navigate('/owner/people?tab=agents')}>
              Manage Agents
            </Button>
            <Button variant="outline" className="w-full justify-start" onClick={() => navigate('/owner/admins')}>
              Admin Employees
            </Button>
          </div>
        </Card>

        <Card className="p-6">
          <h3 className="font-semibold mb-4">System Settings</h3>
          <div className="space-y-2">
            <Button variant="outline" className="w-full justify-start" onClick={() => navigate('/owner/permissions')}>
              Permissions Matrix
            </Button>
            <Button variant="outline" className="w-full justify-start" onClick={() => navigate('/owner/settings')}>
              Safety Settings
            </Button>
            <Button variant="outline" className="w-full justify-start" onClick={() => navigate('/owner/audit')}>
              Audit Logs
            </Button>
          </div>
        </Card>
      </div>
    </div>
  );
}
