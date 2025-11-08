import { useEffect, useState } from "react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { supabase } from "@/integrations/supabase/client";
import { useNavigate } from "react-router-dom";
import { AlertTriangle, CheckCircle, Clock, Users } from "lucide-react";

export default function OwnerOverview() {
  const navigate = useNavigate();
  const [stats, setStats] = useState({
    pendingPhotos: 0,
    pendingEdits: 0,
    pendingDeletions: 0,
    pendingAdmins: 0,
  });

  useEffect(() => {
    fetchStats();
  }, []);

  const fetchStats = async () => {
    const [photos, edits, deletions, admins] = await Promise.all([
      supabase.from('photo_moderation_queue').select('id', { count: 'exact', head: true }).eq('status', 'pending'),
      supabase.from('profile_change_requests').select('id', { count: 'exact', head: true }).eq('status', 'pending'),
      supabase.from('deletion_requests').select('id', { count: 'exact', head: true }).eq('status', 'pending'),
      supabase.from('admin_employees').select('id', { count: 'exact', head: true }).eq('kyc_status', 'pending'),
    ]);

    setStats({
      pendingPhotos: photos.count || 0,
      pendingEdits: edits.count || 0,
      pendingDeletions: deletions.count || 0,
      pendingAdmins: admins.count || 0,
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
            Review Photos →
          </Button>
        </Card>

        <Card className="p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-muted-foreground">Pending Edits</p>
              <p className="text-3xl font-bold">{stats.pendingEdits}</p>
            </div>
            <AlertTriangle className="h-8 w-8 text-warning" />
          </div>
          <Button 
            variant="link" 
            className="mt-4 p-0 h-auto" 
            onClick={() => navigate('/owner/moderation/edits')}
          >
            Review Edits →
          </Button>
        </Card>

        <Card className="p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-muted-foreground">Deletion Requests</p>
              <p className="text-3xl font-bold">{stats.pendingDeletions}</p>
            </div>
            <AlertTriangle className="h-8 w-8 text-destructive" />
          </div>
          <Button 
            variant="link" 
            className="mt-4 p-0 h-auto" 
            onClick={() => navigate('/owner/deletions')}
          >
            Review Requests →
          </Button>
        </Card>

        <Card className="p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-muted-foreground">Pending Admins</p>
              <p className="text-3xl font-bold">{stats.pendingAdmins}</p>
            </div>
            <Users className="h-8 w-8 text-primary" />
          </div>
          <Button 
            variant="link" 
            className="mt-4 p-0 h-auto" 
            onClick={() => navigate('/owner/admins')}
          >
            Approve Admins →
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
