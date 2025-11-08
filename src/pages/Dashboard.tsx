import { useEffect, useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '@/lib/auth';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { LogOut, User, Heart, Search, Settings, MessageCircle, Shield } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';

const Dashboard = () => {
  const { user, loading, signOut, userRole, isOwner } = useAuth();
  const navigate = useNavigate();
  const [profileId, setProfileId] = useState<string | null>(null);

  useEffect(() => {
    if (!loading && !user) {
      navigate('/auth/signin');
    }
    
    // Redirect based on role
    if (!loading && user && userRole) {
      if (userRole === 'owner') {
        navigate('/owner');
      } else if (userRole === 'agent') {
        navigate('/agent');
      } else if (userRole === 'admin') {
        navigate('/admin');
      }
    }

    // Fetch user's profile ID
    if (user) {
      fetchProfileId();
    }
  }, [user, loading, navigate, userRole]);

  const fetchProfileId = async () => {
    if (!user) return;
    
    const { data } = await supabase
      .from('profiles')
      .select('id')
      .eq('owner_user_id', user.id)
      .maybeSingle();
    
    if (data) {
      setProfileId(data.id);
    }
  };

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
      <header className="border-b bg-card">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <Link to="/" className="text-2xl font-bold bg-gradient-to-r from-primary to-primary/70 bg-clip-text text-transparent">
            People Matrimony
          </Link>
          <div className="flex items-center gap-3">
            <Link to="/">
              <Button variant="ghost" size="sm">Home</Button>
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
        <div className="mb-8">
          <h1 className="text-3xl font-bold mb-2">Welcome to Your Dashboard</h1>
          <p className="text-muted-foreground">Manage your profile and find your perfect match</p>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {isOwner && (
            <Card className="hover:shadow-lg transition-shadow cursor-pointer bg-gradient-to-br from-purple-500/10 to-pink-500/10 border-purple-500/20" onClick={() => navigate('/owner')}>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Shield className="h-5 w-5 text-purple-500" />
                  Owner Console
                </CardTitle>
                <CardDescription>Platform-wide controls and approvals</CardDescription>
              </CardHeader>
              <CardContent>
                <Button className="w-full bg-gradient-to-r from-purple-500 to-pink-500">Access Console</Button>
              </CardContent>
            </Card>
          )}

          <Card className="hover:shadow-lg transition-shadow cursor-pointer" onClick={() => profileId ? navigate(`/profile/${profileId}`) : navigate('/profile/create')}>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <User className="h-5 w-5 text-primary" />
                My Profile
              </CardTitle>
              <CardDescription>{profileId ? 'View your matrimonial profile' : 'Create your matrimonial profile'}</CardDescription>
            </CardHeader>
            <CardContent>
              <Button className="w-full">{profileId ? 'View Profile' : 'Create Profile'}</Button>
            </CardContent>
          </Card>

          <Card className="hover:shadow-lg transition-shadow cursor-pointer" onClick={() => navigate('/search')}>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Search className="h-5 w-5 text-accent" />
                Search Matches
              </CardTitle>
              <CardDescription>Find profiles that match your preferences</CardDescription>
            </CardHeader>
            <CardContent>
              <Button variant="secondary" className="w-full">Start Searching</Button>
            </CardContent>
          </Card>

          <Card className="hover:shadow-lg transition-shadow cursor-pointer" onClick={() => navigate('/chat')}>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <MessageCircle className="h-5 w-5 text-secondary" />
                Messages
              </CardTitle>
              <CardDescription>Chat with your matches privately</CardDescription>
            </CardHeader>
            <CardContent>
              <Button variant="secondary" className="w-full">Open Chat</Button>
            </CardContent>
          </Card>

          <Card className="hover:shadow-lg transition-shadow cursor-pointer" onClick={() => navigate('/dashboard/shortlists')}>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Heart className="h-5 w-5 text-gold" />
                Shortlists
              </CardTitle>
              <CardDescription>View profiles you've saved for later</CardDescription>
            </CardHeader>
            <CardContent>
              <Button variant="outline" className="w-full">View Shortlists</Button>
            </CardContent>
          </Card>

          <Card className="hover:shadow-lg transition-shadow cursor-pointer" onClick={() => navigate('/dashboard/unlocks')}>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Heart className="h-5 w-5 text-primary" />
                Contact Unlocks
              </CardTitle>
              <CardDescription>View contacts you've unlocked</CardDescription>
            </CardHeader>
            <CardContent>
              <Button variant="outline" className="w-full">View Unlocks</Button>
            </CardContent>
          </Card>

          <Card className="hover:shadow-lg transition-shadow cursor-pointer" onClick={() => navigate('/profile/settings')}>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Settings className="h-5 w-5 text-accent" />
                Privacy Settings
              </CardTitle>
              <CardDescription>Manage photo privacy and visibility</CardDescription>
            </CardHeader>
            <CardContent>
              <Button variant="outline" className="w-full">Privacy Settings</Button>
            </CardContent>
          </Card>

          <Card className="hover:shadow-lg transition-shadow cursor-pointer" onClick={() => navigate('/dashboard/preferences')}>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Settings className="h-5 w-5 text-accent" />
                Preferences
              </CardTitle>
              <CardDescription>Set your partner preferences</CardDescription>
            </CardHeader>
            <CardContent>
              <Button variant="outline" className="w-full">Edit Preferences</Button>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;