import { useEffect, useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/lib/auth';
import { ArrowLeft, LogOut } from 'lucide-react';
import PhotoUpload from '@/components/PhotoUpload';
import { toast } from 'sonner';

const ProfileSettings = () => {
  const { user, signOut } = useAuth();
  const navigate = useNavigate();
  const [profile, setProfile] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) {
      navigate('/auth/signin');
      return;
    }
    fetchProfile();
  }, [user]);

  const fetchProfile = async () => {
    if (!user) return;

    const { data, error } = await supabase
      .from('profiles')
      .select('*')
      .eq('owner_user_id', user.id)
      .maybeSingle();

    if (data) {
      setProfile(data);
    } else if (!error) {
      toast.info('No profile found. Create one to get started.');
    }
    
    setLoading(false);
  };

  const handlePhotosUpdated = (photos: string[], privacy: 'public' | 'blurred' | 'private') => {
    setProfile({ ...profile, photos, privacy });
  };

  if (loading) {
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
          <div className="flex items-center gap-4">
            <Button variant="ghost" size="sm" onClick={() => navigate('/dashboard')}>
              <ArrowLeft className="h-4 w-4 mr-2" />
              Back
            </Button>
            <Link to="/" className="text-xl font-bold bg-gradient-to-r from-primary to-primary/70 bg-clip-text text-transparent">
              People Matrimony
            </Link>
            {profile && (
              <Button
                variant="secondary"
                size="sm"
                onClick={() => navigate(`/profile/${profile.id}`)}
              >
                View My Profile
              </Button>
            )}
          </div>
          <nav className="flex items-center gap-3">
            <span className="text-sm text-muted-foreground">{user?.email}</span>
            <Button variant="outline" size="sm" onClick={() => signOut()}>
              <LogOut className="h-4 w-4 mr-2" />
              Sign Out
            </Button>
          </nav>
        </div>
      </header>

      <div className="container mx-auto px-4 py-8">
        <div className="max-w-2xl mx-auto">
          <div className="mb-8">
            <h1 className="text-3xl font-bold mb-2">Profile Settings</h1>
            <p className="text-muted-foreground">Manage your photos and privacy settings</p>
          </div>

          {profile ? (
            <PhotoUpload
              profileId={profile.id}
              currentPhotos={profile.photos || []}
              privacy={profile.privacy}
              onPhotosUpdated={handlePhotosUpdated}
            />
          ) : (
            <div className="text-center py-12">
              <p className="text-muted-foreground mb-4">You don't have a profile yet.</p>
              <Button onClick={() => navigate('/profile/create')}>
                Create Profile
              </Button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default ProfileSettings;
