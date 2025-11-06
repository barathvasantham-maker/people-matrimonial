import { useEffect, useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Switch } from '@/components/ui/switch';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/lib/auth';
import { toast } from 'sonner';
import { Copy, Edit, Eye, Plus } from 'lucide-react';
import { format } from 'date-fns';

interface Profile {
  id: string;
  gender: string;
  date_of_birth: string;
  city: string;
  state: string;
  status: string;
  photos: string[];
  updated_at: string;
  profession?: string;
}

const ManageProfiles = () => {
  const { user } = useAuth();
  const [profiles, setProfiles] = useState<Profile[]>([]);
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState<Record<string, { views: number; unlocks: number }>>({});

  useEffect(() => {
    if (user) {
      fetchProfiles();
    }
  }, [user]);

  const fetchProfiles = async () => {
    const { data, error } = await supabase
      .from('profiles')
      .select('*')
      .eq('managed_by_agent_id', user?.id)
      .order('updated_at', { ascending: false });

    if (!error && data) {
      setProfiles(data);
      await fetchStats(data.map(p => p.id));
    }
    setLoading(false);
  };

  const fetchStats = async (profileIds: string[]) => {
    const statsMap: Record<string, { views: number; unlocks: number }> = {};

    for (const id of profileIds) {
      // Views
      const { count: viewCount } = await supabase
        .from('profile_views')
        .select('*', { count: 'exact', head: true })
        .eq('profile_id', id);

      // Unlocks
      const { count: unlockCount } = await supabase
        .from('contact_unlocks')
        .select('*', { count: 'exact', head: true })
        .eq('profile_id', id)
        .eq('status', 'success');

      statsMap[id] = {
        views: viewCount || 0,
        unlocks: unlockCount || 0,
      };
    }

    setStats(statsMap);
  };

  const calculateAge = (dob: string) => {
    const today = new Date();
    const birthDate = new Date(dob);
    let age = today.getFullYear() - birthDate.getFullYear();
    const m = today.getMonth() - birthDate.getMonth();
    if (m < 0 || (m === 0 && today.getDate() < birthDate.getDate())) {
      age--;
    }
    return age;
  };

  const toggleStatus = async (profileId: string, currentStatus: string) => {
    const newStatus = currentStatus === 'active' ? 'paused' : 'active';
    
    const { error } = await supabase
      .from('profiles')
      .update({ status: newStatus })
      .eq('id', profileId);

    if (error) {
      toast.error('Failed to update status');
    } else {
      toast.success(`Profile ${newStatus === 'active' ? 'activated' : 'paused'}`);
      fetchProfiles();
    }
  };

  const duplicateProfile = async (profileId: string) => {
    const profile = profiles.find(p => p.id === profileId);
    if (!profile) return;

    const { id, updated_at, created_at, ...profileData } = profile as any;
    
    const { error } = await supabase
      .from('profiles')
      .insert({
        ...profileData,
        status: 'draft',
      });

    if (error) {
      toast.error('Failed to duplicate profile');
    } else {
      toast.success('Profile duplicated successfully');
      fetchProfiles();
    }
  };

  if (loading) {
    return <div className="text-center py-12">Loading...</div>;
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-3xl font-bold mb-2">Manage Profiles</h1>
          <p className="text-muted-foreground">Create and manage matrimonial profiles</p>
        </div>
        <Button>
          <Plus className="h-4 w-4 mr-2" />
          Create Profile
        </Button>
      </div>

      <Card>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Photo</TableHead>
                <TableHead>Name/Age</TableHead>
                <TableHead>City</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Views</TableHead>
                <TableHead>Unlocks</TableHead>
                <TableHead>Updated</TableHead>
                <TableHead>Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {profiles.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={8} className="text-center py-12 text-muted-foreground">
                    No profiles found. Create your first profile to get started.
                  </TableCell>
                </TableRow>
              ) : (
                profiles.map((profile) => (
                  <TableRow key={profile.id}>
                    <TableCell>
                      <div className="w-12 h-12 rounded-lg overflow-hidden bg-muted">
                        {profile.photos && profile.photos.length > 0 ? (
                          <img src={profile.photos[0]} alt="" className="w-full h-full object-cover" />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center text-xs text-muted-foreground">
                            No photo
                          </div>
                        )}
                      </div>
                    </TableCell>
                    <TableCell>
                      <div>
                        <div className="font-medium">
                          {profile.gender === 'male' ? 'Groom' : 'Bride'}
                        </div>
                        <div className="text-sm text-muted-foreground">
                          {calculateAge(profile.date_of_birth)} years
                        </div>
                      </div>
                    </TableCell>
                    <TableCell>
                      {profile.city}, {profile.state}
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-2">
                        <Switch
                          checked={profile.status === 'active'}
                          onCheckedChange={() => toggleStatus(profile.id, profile.status)}
                        />
                        <Badge variant={profile.status === 'active' ? 'default' : 'secondary'}>
                          {profile.status}
                        </Badge>
                      </div>
                    </TableCell>
                    <TableCell>{stats[profile.id]?.views || 0}</TableCell>
                    <TableCell>{stats[profile.id]?.unlocks || 0}</TableCell>
                    <TableCell className="text-sm text-muted-foreground">
                      {format(new Date(profile.updated_at), 'MMM d, yyyy')}
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-2">
                        <Button size="sm" variant="ghost">
                          <Eye className="h-4 w-4" />
                        </Button>
                        <Button size="sm" variant="ghost">
                          <Edit className="h-4 w-4" />
                        </Button>
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={() => duplicateProfile(profile.id)}
                        >
                          <Copy className="h-4 w-4" />
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
};

export default ManageProfiles;
