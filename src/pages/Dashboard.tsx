import { useEffect, useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '@/lib/auth';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { 
  LogOut, User, Heart, Search, Settings, MessageCircle, Shield, 
  Eye, Send, Inbox, Camera, Award, Users, Sparkles, TrendingUp,
  AlertCircle, CheckCircle2
} from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import Logo from '@/components/Logo';
import NotificationDropdown from '@/components/NotificationDropdown';

interface ProfileData {
  id: string;
  photos: string[] | null;
  about: string | null;
  education_id: string | null;
  occupation_id: string | null;
  rasi_id: string | null;
  family_details: any;
}

interface ActivityCounts {
  interestsReceived: number;
  interestsSent: number;
  profileViews: number;
  newMatches: number;
}

const Dashboard = () => {
  const { user, loading, signOut, userRole, isOwner } = useAuth();
  const navigate = useNavigate();
  const [profileData, setProfileData] = useState<ProfileData | null>(null);
  const [profileCompleteness, setProfileCompleteness] = useState(0);
  const [activityCounts, setActivityCounts] = useState<ActivityCounts>({
    interestsReceived: 0,
    interestsSent: 0,
    profileViews: 0,
    newMatches: 0,
  });
  const [incompleteFields, setIncompleteFields] = useState<string[]>([]);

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

    if (user) {
      fetchDashboardData();
    }
  }, [user, loading, navigate, userRole]);

  const fetchDashboardData = async () => {
    if (!user) return;

    // Fetch profile data
    const { data: profile } = await supabase
      .from('profiles')
      .select('id, photos, about, education_id, occupation_id, rasi_id, family_details')
      .eq('owner_user_id', user.id)
      .maybeSingle();

    if (profile) {
      setProfileData(profile);
      calculateProfileCompleteness(profile);
    }

    // Fetch activity counts
    const [interestsReceivedRes, interestsSentRes, profileViewsRes] = await Promise.all([
      supabase
        .from('interests')
        .select('id', { count: 'exact', head: true })
        .eq('receiver_profile_id', profile?.id || ''),
      
      supabase
        .from('interests')
        .select('id', { count: 'exact', head: true })
        .eq('sender_user_id', user.id),
      
      supabase
        .from('profile_views')
        .select('id', { count: 'exact', head: true })
        .eq('profile_id', profile?.id || '')
    ]);

    setActivityCounts({
      interestsReceived: interestsReceivedRes.count || 0,
      interestsSent: interestsSentRes.count || 0,
      profileViews: profileViewsRes.count || 0,
      newMatches: 0, // This would require more complex logic
    });
  };

  const calculateProfileCompleteness = (profile: ProfileData) => {
    const fields = [
      { name: 'Photos', value: profile.photos && profile.photos.length >= 3 },
      { name: 'About', value: profile.about },
      { name: 'Education', value: profile.education_id },
      { name: 'Occupation', value: profile.occupation_id },
      { name: 'Family', value: profile.family_details },
      { name: 'Horoscope', value: profile.rasi_id },
    ];

    const completed = fields.filter(f => f.value).length;
    const incomplete = fields.filter(f => !f.value).map(f => f.name);
    
    setProfileCompleteness((completed / fields.length) * 100);
    setIncompleteFields(incomplete);
  };

  if (loading || !user) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-pulse text-lg">Loading...</div>
      </div>
    );
  }

  const firstName = user.email?.split('@')[0] || 'User';

  return (
    <div className="min-h-screen bg-muted/30">
      {/* Header */}
      <header className="border-b bg-card sticky top-0 z-50">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <Logo to="/" />
          <div className="flex items-center gap-3">
            <Link to="/">
              <Button variant="ghost" size="sm">Home</Button>
            </Link>
            <NotificationDropdown />
            <span className="text-sm text-muted-foreground hidden md:block">{user.email}</span>
            <Button variant="outline" size="sm" onClick={() => signOut()}>
              <LogOut className="h-4 w-4 mr-2" />
              Sign Out
            </Button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <div className="container mx-auto px-4 py-8 max-w-7xl">
        {/* Welcome Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold mb-4">Hi, {firstName}!</h1>
          
          <Card className="bg-gradient-to-r from-primary/10 to-primary/5 border-primary/20">
            <CardContent className="pt-6">
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm font-medium">Profile Completeness</span>
                <span className="text-sm font-bold text-primary">{Math.round(profileCompleteness)}%</span>
              </div>
              <Progress value={profileCompleteness} className="h-2" />
              {profileCompleteness < 100 && (
                <p className="text-xs text-muted-foreground mt-2">
                  Complete your profile to get better matches
                </p>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Owner Console Card - if applicable */}
        {isOwner && (
          <Card className="mb-6 bg-gradient-to-br from-purple-500/10 to-pink-500/10 border-purple-500/20 cursor-pointer hover:shadow-lg transition-shadow" onClick={() => navigate('/owner')}>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Shield className="h-5 w-5 text-purple-500" />
                Owner Console
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-muted-foreground mb-4">Platform-wide controls and approvals</p>
              <Button className="bg-gradient-to-r from-purple-500 to-pink-500">Access Console</Button>
            </CardContent>
          </Card>
        )}

        {/* Matches Summary Widgets */}
        <div className="mb-8">
          <h2 className="text-xl font-semibold mb-4">Your Matches</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <Card className="hover:shadow-lg transition-shadow cursor-pointer" onClick={() => navigate('/search?filter=new')}>
              <CardHeader className="pb-3">
                <CardTitle className="text-sm font-medium flex items-center gap-2">
                  <Sparkles className="h-4 w-4 text-primary" />
                  New Matches
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold text-primary">{activityCounts.newMatches}</div>
                <p className="text-xs text-muted-foreground mt-1">Since last login</p>
              </CardContent>
            </Card>

            <Card className="hover:shadow-lg transition-shadow cursor-pointer" onClick={() => navigate('/search?filter=daily')}>
              <CardHeader className="pb-3">
                <CardTitle className="text-sm font-medium flex items-center gap-2">
                  <TrendingUp className="h-4 w-4 text-accent" />
                  Daily Recommendations
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold text-accent">12</div>
                <p className="text-xs text-muted-foreground mt-1">Curated for you</p>
              </CardContent>
            </Card>

            <Card className="hover:shadow-lg transition-shadow cursor-pointer" onClick={() => navigate('/search?filter=mutual')}>
              <CardHeader className="pb-3">
                <CardTitle className="text-sm font-medium flex items-center gap-2">
                  <Heart className="h-4 w-4 text-destructive" />
                  Mutual Matches
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold text-destructive">3</div>
                <p className="text-xs text-muted-foreground mt-1">Both interested</p>
              </CardContent>
            </Card>

            <Card className="hover:shadow-lg transition-shadow cursor-pointer" onClick={() => navigate('/search')}>
              <CardHeader className="pb-3">
                <CardTitle className="text-sm font-medium flex items-center gap-2">
                  <Users className="h-4 w-4 text-secondary" />
                  You May Like
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold text-secondary">24</div>
                <p className="text-xs text-muted-foreground mt-1">Based on preferences</p>
              </CardContent>
            </Card>
          </div>
        </div>

        {/* Activity Section & Quick Actions */}
        <div className="grid lg:grid-cols-3 gap-6 mb-8">
          {/* Activity Section */}
          <div className="lg:col-span-2">
            <h2 className="text-xl font-semibold mb-4">Recent Activity</h2>
            <div className="grid sm:grid-cols-2 gap-4">
              <Card className="hover:shadow-lg transition-shadow cursor-pointer" onClick={() => navigate('/interests?tab=received')}>
                <CardHeader className="pb-3">
                  <CardTitle className="text-sm font-medium flex items-center gap-2">
                    <Inbox className="h-4 w-4 text-primary" />
                    Interests Received
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{activityCounts.interestsReceived}</div>
                  <p className="text-xs text-muted-foreground mt-1">View all →</p>
                </CardContent>
              </Card>

              <Card className="hover:shadow-lg transition-shadow cursor-pointer" onClick={() => navigate('/interests?tab=sent')}>
                <CardHeader className="pb-3">
                  <CardTitle className="text-sm font-medium flex items-center gap-2">
                    <Send className="h-4 w-4 text-accent" />
                    Interests Sent
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{activityCounts.interestsSent}</div>
                  <p className="text-xs text-muted-foreground mt-1">View all →</p>
                </CardContent>
              </Card>

              <Card className="hover:shadow-lg transition-shadow cursor-pointer" onClick={() => navigate('/chat')}>
                <CardHeader className="pb-3">
                  <CardTitle className="text-sm font-medium flex items-center gap-2">
                    <MessageCircle className="h-4 w-4 text-secondary" />
                    New Messages
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">0</div>
                  <p className="text-xs text-muted-foreground mt-1">Open chat →</p>
                </CardContent>
              </Card>

              <Card className="hover:shadow-lg transition-shadow cursor-pointer" onClick={() => navigate('/dashboard/views')}>
                <CardHeader className="pb-3">
                  <CardTitle className="text-sm font-medium flex items-center gap-2">
                    <Eye className="h-4 w-4 text-gold" />
                    Profile Views
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{activityCounts.profileViews}</div>
                  <p className="text-xs text-muted-foreground mt-1">Who viewed you →</p>
                </CardContent>
              </Card>
            </div>
          </div>

          {/* Quick Actions */}
          <div>
            <h2 className="text-xl font-semibold mb-4">Quick Actions</h2>
            <Card>
              <CardContent className="pt-6 space-y-3">
                <Button 
                  variant="outline" 
                  className="w-full justify-start" 
                  onClick={() => profileData ? navigate(`/profile/edit`) : navigate('/register')}
                >
                  <User className="h-4 w-4 mr-2" />
                  Update Profile
                </Button>
                <Button 
                  variant="outline" 
                  className="w-full justify-start"
                  onClick={() => navigate('/dashboard/preferences')}
                >
                  <Settings className="h-4 w-4 mr-2" />
                  Edit Partner Preferences
                </Button>
                <Button 
                  variant="outline" 
                  className="w-full justify-start"
                  onClick={() => navigate('/profile/edit?section=photos')}
                >
                  <Camera className="h-4 w-4 mr-2" />
                  Upload Photos
                </Button>
                <Button 
                  variant="default" 
                  className="w-full justify-start bg-gradient-to-r from-primary to-primary/80"
                  onClick={() => navigate('/upgrade')}
                >
                  <Award className="h-4 w-4 mr-2" />
                  Upgrade Membership
                </Button>
              </CardContent>
            </Card>
          </div>
        </div>

        {/* Profile Strength & Reminders */}
        {incompleteFields.length > 0 && (
          <Card className="border-orange-500/20 bg-orange-500/5">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-orange-600">
                <AlertCircle className="h-5 w-5" />
                Complete Your Profile
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-muted-foreground mb-4">
                Add these details to improve your profile visibility and get better matches:
              </p>
              <div className="space-y-2">
                {incompleteFields.map((field) => (
                  <div key={field} className="flex items-center gap-2 text-sm">
                    <div className="h-2 w-2 rounded-full bg-orange-500"></div>
                    <span>{field}</span>
                  </div>
                ))}
              </div>
              <Button 
                variant="outline" 
                className="mt-4 border-orange-500 text-orange-600 hover:bg-orange-500/10"
                onClick={() => navigate('/profile/edit')}
              >
                Complete Now
              </Button>
            </CardContent>
          </Card>
        )}

        {profileCompleteness === 100 && (
          <Card className="border-green-500/20 bg-green-500/5">
            <CardContent className="pt-6 flex items-center gap-3">
              <CheckCircle2 className="h-6 w-6 text-green-600" />
              <div>
                <p className="font-semibold text-green-600">Profile Complete!</p>
                <p className="text-sm text-muted-foreground">Your profile is 100% complete. Great job!</p>
              </div>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
};

export default Dashboard;
